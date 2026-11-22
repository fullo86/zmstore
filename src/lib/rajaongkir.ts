import "server-only";

import { env, isProduction } from "@/lib/env";

const BASE_URL = (env.RAJAONGKIR_BASE_URL || "https://rajaongkir.komerce.id/api/v1").replace(/\/$/, "");

export class RajaOngkirError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status = 500, code?: string) {
    super(message);
    this.name = "RajaOngkirError";
    this.status = status;
    this.code = code;
  }
}

export interface Destination {
  id: string;
  label: string;
  province_name: string;
  city_name: string;
  district_name: string;
  subdistrict_name: string;
  zip_code: string;
}

export interface ShippingRate {
  courier: string;
  courier_name: string;
  service: string;
  description: string;
  cost: number;
  etd: string;
  source: "rajaongkir" | "mock";
}

interface KomerceResponse<T> {
  meta: { message: string; code: number; status: string };
  data: T;
}

export function isRajaOngkirMock(): boolean {
  return !env.RAJAONGKIR_API_KEY || (env.RAJAONGKIR_MOCK === "true" && !isProduction);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!env.RAJAONGKIR_API_KEY) {
    throw new RajaOngkirError("RAJAONGKIR_API_KEY belum dikonfigurasi.", 503, "CONFIG_MISSING");
  }
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: { key: env.RAJAONGKIR_API_KEY, Accept: "application/json", ...(init.headers || {}) },
      signal: AbortSignal.timeout(20_000),
      cache: "no-store",
    });
  } catch {
    throw new RajaOngkirError("Tidak dapat menghubungi RajaOngkir. Coba lagi.", 502, "NETWORK_ERROR");
  }

  const text = await response.text();
  let json: KomerceResponse<T> | null = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    // ignore
  }
  if (!response.ok || !json || json.meta?.status === "failed") {
    throw new RajaOngkirError(
      json?.meta?.message || `RajaOngkir gagal (HTTP ${response.status})`,
      response.status,
      String(json?.meta?.code ?? ""),
    );
  }
  return json.data;
}

const searchCache = new Map<string, { expires: number; data: Destination[] }>();
const rateCache = new Map<string, { expires: number; data: ShippingRate[] }>();

function normalizeDestination(raw: Record<string, unknown>): Destination {
  return {
    id: String(raw.id ?? ""),
    label: String(raw.label ?? ""),
    province_name: String(raw.province_name ?? ""),
    city_name: String(raw.city_name ?? ""),
    district_name: String(raw.district_name ?? ""),
    subdistrict_name: String(raw.subdistrict_name ?? ""),
    zip_code: String(raw.zip_code ?? ""),
  };
}

export async function searchDestinations(query: string, limit = 10): Promise<Destination[]> {
  const q = query.trim();
  if (q.length < 3) return [];

  if (isRajaOngkirMock()) return mockSearch(q, limit);

  const cacheKey = `${q.toLowerCase()}:${limit}`;
  const cached = searchCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.data;

  const data = await request<Record<string, unknown>[]>(
    `/destination/domestic-destination?search=${encodeURIComponent(q)}&limit=${limit}&offset=0`,
  );
  const normalized = (Array.isArray(data) ? data : []).map(normalizeDestination).filter((d) => d.id);
  searchCache.set(cacheKey, { expires: Date.now() + 5 * 60_000, data: normalized });
  return normalized;
}

export async function getDestinationById(id: string): Promise<Destination | null> {
  if (isRajaOngkirMock()) {
    return MOCK_DESTINATIONS.find((d) => d.id === id) ?? null;
  }
  try {
    const data = await request<Record<string, unknown>[]>(
      `/destination/domestic-destination?search=${encodeURIComponent(id)}&limit=10&offset=0`,
    );
    const found = (Array.isArray(data) ? data : []).map(normalizeDestination).find((d) => d.id === id);
    return found ?? null;
  } catch {
    return null;
  }
}

export async function calculateShipping(input: {
  origin: string;
  destination: string;
  weight: number;
  couriers?: string[];
}): Promise<ShippingRate[]> {
  const weight = Math.max(1, Math.round(input.weight));
  const couriers = input.couriers?.length ? input.couriers : ["jne", "jnt", "sicepat", "anteraja", "pos"];

  if (isRajaOngkirMock()) return mockRates(input.destination, weight, couriers);

  const cacheKey = `${input.origin}:${input.destination}:${weight}:${couriers.join(",")}`;
  const cached = rateCache.get(cacheKey);
  if (cached && cached.expires > Date.now()) return cached.data;

  const body = new URLSearchParams({
    origin: input.origin,
    destination: input.destination,
    weight: String(weight),
    courier: couriers.join(":"),
    price: "lowest",
  });

  const data = await request<Record<string, unknown>[]>("/calculate/domestic-cost", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });

  const rates: ShippingRate[] = (Array.isArray(data) ? data : []).map((item) => ({
    courier: String(item.code ?? "").toLowerCase(),
    courier_name: String(item.name ?? ""),
    service: String(item.service ?? ""),
    description: String(item.description ?? ""),
    cost: Number(item.cost ?? 0),
    etd: String(item.etd ?? ""),
    source: "rajaongkir" as const,
  })).filter((r) => r.courier && r.cost >= 0);

  rateCache.set(cacheKey, { expires: Date.now() + 10 * 60_000, data: rates });
  return rates;
}

// ----------------------------------------------------------------------------
// Mode demo (HANYA development / tanpa API key). Tidak dipakai jika key tersedia.
// ----------------------------------------------------------------------------

const MOCK_DESTINATIONS: Destination[] = [
  { id: "1507", label: "Kebayoran Baru, Jakarta Selatan, DKI Jakarta", province_name: "DKI Jakarta", city_name: "Jakarta Selatan", district_name: "Kebayoran Baru", subdistrict_name: "Senayan", zip_code: "12190" },
  { id: "1508", label: "Menteng, Jakarta Pusat, DKI Jakarta", province_name: "DKI Jakarta", city_name: "Jakarta Pusat", district_name: "Menteng", subdistrict_name: "Menteng", zip_code: "10310" },
  { id: "1510", label: "Kemang, Jakarta Selatan, DKI Jakarta", province_name: "DKI Jakarta", city_name: "Jakarta Selatan", district_name: "Mampang Prapatan", subdistrict_name: "Kemang", zip_code: "12730" },
  { id: "1521", label: "Bandung Wetan, Bandung, Jawa Barat", province_name: "Jawa Barat", city_name: "Bandung", district_name: "Bandung Wetan", subdistrict_name: "Citarum", zip_code: "40115" },
  { id: "1530", label: "Gubeng, Surabaya, Jawa Timur", province_name: "Jawa Timur", city_name: "Surabaya", district_name: "Gubeng", subdistrict_name: "Airlangga", zip_code: "60286" },
  { id: "1540", label: "Semarang Tengah, Semarang, Jawa Tengah", province_name: "Jawa Tengah", city_name: "Semarang", district_name: "Semarang Tengah", subdistrict_name: "Pekunden", zip_code: "50241" },
  { id: "1550", label: "Denpasar Barat, Denpasar, Bali", province_name: "Bali", city_name: "Denpasar", district_name: "Denpasar Barat", subdistrict_name: "Dauh Puri", zip_code: "80113" },
  { id: "1560", label: "Medan Baru, Medan, Sumatera Utara", province_name: "Sumatera Utara", city_name: "Medan", district_name: "Medan Baru", subdistrict_name: "Petisah Hulu", zip_code: "20153" },
  { id: "1570", label: "Ujung Pandang, Makassar, Sulawesi Selatan", province_name: "Sulawesi Selatan", city_name: "Makassar", district_name: "Ujung Pandang", subdistrict_name: "Losari", zip_code: "90111" },
  { id: "1580", label: "Yogyakarta, DI Yogyakarta", province_name: "DI Yogyakarta", city_name: "Yogyakarta", district_name: "Gondokusuman", subdistrict_name: "Baciro", zip_code: "55225" },
];

function mockSearch(query: string, limit: number): Destination[] {
  const q = query.toLowerCase();
  return MOCK_DESTINATIONS.filter((d) =>
    d.label.toLowerCase().includes(q) || d.city_name.toLowerCase().includes(q) || d.zip_code.includes(q),
  ).slice(0, limit);
}

function mockRates(destination: string, weight: number, couriers: string[]): ShippingRate[] {
  const cityFactor: Record<string, number> = { "1507": 1, "1508": 1, "1510": 1.05, "1521": 1.3, "1530": 1.7, "1540": 1.5, "1550": 1.9, "1560": 2.1, "1570": 2.3, "1580": 1.4 };
  const factor = cityFactor[destination] ?? 1.6;
  const baseByCourier: Record<string, number> = { jne: 19_000, jnt: 18_000, sicepat: 17_500, anteraja: 18_500, pos: 16_000, tiki: 19_500, ninja: 18_000, lion: 16_500 };
  const etdByCourier: Record<string, string> = { jne: "2-3 hari", jnt: "2-4 hari", sicepat: "1-2 hari", anteraja: "2-3 hari", pos: "3-5 hari", tiki: "3-4 hari", ninja: "2-4 hari", lion: "3-5 hari" };
  const kg = Math.ceil(weight / 1000);

  return couriers.flatMap((courier) => {
    const base = baseByCourier[courier] ?? 18_000;
    const cost = Math.round((base * factor * kg) / 500) * 500;
    return [
      {
        courier,
        courier_name: courier.toUpperCase(),
        service: "REG",
        description: "Reguler (demo)",
        cost,
        etd: etdByCourier[courier] ?? "2-4 hari",
        source: "mock" as const,
      },
      {
        courier,
        courier_name: courier.toUpperCase(),
        service: "YES",
        description: "Yakin Esok Sampai (demo)",
        cost: cost + Math.round(12_000 * factor),
        etd: "1 hari",
        source: "mock" as const,
      },
    ];
  });
}
