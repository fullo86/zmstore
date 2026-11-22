import "server-only";

import { ShippingService } from "@/models";
import { calculateShipping, isRajaOngkirMock, ShippingRate } from "@/lib/rajaongkir";
import { getStoreSettings } from "@/lib/settings";

export interface ShippingOption {
  courier: string;
  courierName: string;
  service: string;
  description: string;
  cost: number;
  etd: string;
}

export async function getShippingOptions(destinationId: string, weight: number): Promise<{
  options: ShippingOption[];
  mock: boolean;
  origin: string;
}> {
  const settings = await getStoreSettings();
  const origin = settings.origin_district_id || "1507";
  const weightGram = Math.max(1, Math.round(weight));

  const rates = await calculateShipping({
    origin,
    destination: destinationId,
    weight: weightGram,
    couriers: ["jne", "jnt", "sicepat", "anteraja", "pos", "tiki", "ninja", "lion"],
  });

  const options = rates.map((rate) => ({
    courier: rate.courier,
    courierName: rate.courier_name,
    service: rate.service,
    description: rate.description,
    cost: Math.round(rate.cost),
    etd: rate.etd,
  }));

  if (options.length) {
    await cacheRates(origin, destinationId, weightGram, rates);
  }

  return { options, mock: isRajaOngkirMock(), origin: settings.origin_label || origin };
}

async function cacheRates(origin: string, destination: string, weight: number, rates: ShippingRate[]) {
  const fetchedAt = new Date();
  const rows = rates.map((rate) => ({
    origin_id: origin,
    destination_id: destination,
    courier: rate.courier,
    service: rate.service,
    description: rate.description,
    cost: Math.round(rate.cost),
    etd: rate.etd,
    weight,
    source: rate.source,
    fetched_at: fetchedAt,
  }));
  try {
    await ShippingService.bulkCreate(rows);
  } catch {
    // Cache ongkir bersifat opsional; kegagalan tidak boleh menghentikan checkout.
  }
}

export interface ValidatedShipping {
  method: "courier" | "pickup";
  courier: string | null;
  service: string | null;
  etd: string | null;
  cost: number;
  label: string;
}

/** Validasi ulang ongkir di server. Nominal dari frontend tidak pernah dipercaya. */
export async function validateShippingSelection(input: {
  method: "courier" | "pickup";
  destinationId?: string | null;
  weight: number;
  courier?: string | null;
  service?: string | null;
}): Promise<{ ok: true; shipping: ValidatedShipping } | { ok: false; message: string }> {
  if (input.method === "pickup") {
    return {
      ok: true,
      shipping: {
        method: "pickup",
        courier: null,
        service: "Ambil di Toko",
        etd: "Siap diambil 1×24 jam",
        cost: 0,
        label: "Ambil di Toko",
      },
    };
  }

  if (!input.destinationId) {
    return { ok: false, message: "Pilih kecamatan tujuan pengiriman terlebih dahulu." };
  }
  if (!input.courier || !input.service) {
    return { ok: false, message: "Pilih kurir dan layanan pengiriman." };
  }

  const { options } = await getShippingOptions(input.destinationId, input.weight);
  const match = options.find(
    (o) => o.courier === input.courier && o.service.toUpperCase() === String(input.service).toUpperCase(),
  );
  if (!match) {
    return { ok: false, message: "Layanan pengiriman tidak tersedia untuk alamat ini. Silakan pilih ulang." };
  }

  return {
    ok: true,
    shipping: {
      method: "courier",
      courier: match.courier,
      service: match.service,
      etd: match.etd,
      cost: match.cost,
      label: `${match.courierName} ${match.service}`,
    },
  };
}
