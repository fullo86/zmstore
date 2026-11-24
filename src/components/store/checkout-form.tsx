"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { Check, Loader2, MapPin, Search, Store, Truck, TicketPercent } from "lucide-react";
import { toast } from "sonner";
import { placeOrderAction, applyCouponAction } from "@/actions/checkout";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { SafeImage } from "@/components/ui/safe-image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn, formatRupiah } from "@/lib/utils";

interface CheckoutLine {
  key: string;
  name: string;
  image: string | null;
  variantLabel: string | null;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface AddressOption {
  id: number;
  label: string;
  recipient_name: string;
  phone: string;
  province_name: string | null;
  city_name: string | null;
  district_id: string | null;
  district_name: string | null;
  postal_code: string | null;
  address: string;
  is_default: boolean;
}

interface MethodOption {
  id: string;
  label: string;
  group: string;
  description: string;
}

interface Destination {
  id: string;
  label: string;
  province_name: string;
  city_name: string;
  district_name: string;
  subdistrict_name: string;
  zip_code: string;
}

interface Rate {
  courier: string;
  courierName: string;
  service: string;
  description: string;
  cost: number;
  etd: string;
}

export function CheckoutForm({
  lines,
  subtotal,
  weight,
  user,
  addresses,
  methods,
  midtransConfigured,
  freeShippingMin,
  taxPercent,
  storeAddress,
}: {
  lines: CheckoutLine[];
  subtotal: number;
  weight: number;
  user: { name: string; email: string; phone: string | null } | null;
  addresses: AddressOption[];
  methods: MethodOption[];
  midtransConfigured: boolean;
  freeShippingMin: number;
  taxPercent: number;
  storeAddress: string;
}) {
  const [state, action] = useActionState(placeOrderAction, initialActionState);
  const defaultAddress = addresses.find((a) => a.is_default) ?? addresses[0];
  const [method, setMethod] = useState<"courier" | "pickup">("courier");
  const [addressId, setAddressId] = useState<string>(defaultAddress ? String(defaultAddress.id) : "new");
  const [recipient, setRecipient] = useState(defaultAddress?.recipient_name ?? user?.name ?? "");
  const [phone, setPhone] = useState(defaultAddress?.phone ?? user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [province, setProvince] = useState(defaultAddress?.province_name ?? "");
  const [city, setCity] = useState(defaultAddress?.city_name ?? "");
  const [districtId, setDistrictId] = useState(defaultAddress?.district_id ?? "");
  const [districtName, setDistrictName] = useState(defaultAddress?.district_name ?? "");
  const [postalCode, setPostalCode] = useState(defaultAddress?.postal_code ?? "");
  const [address, setAddress] = useState(defaultAddress?.address ?? "");
  const [notes, setNotes] = useState("");
  const [saveAddress, setSaveAddress] = useState(!user ? false : addresses.length === 0);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Destination[]>([]);
  const [searching, setSearching] = useState(false);
  const [rates, setRates] = useState<Rate[]>([]);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [ratesError, setRatesError] = useState<string | null>(null);
  const [selectedRate, setSelectedRate] = useState<Rate | null>(null);

  const [coupon, setCoupon] = useState("");
  const [couponApplied, setCouponApplied] = useState<{ code: string; discount: number } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(methods[0]?.id ?? "bca_va");

  const discount = couponApplied?.discount ?? 0;
  const shippingCost = method === "pickup" ? 0 : selectedRate?.cost ?? 0;
  const freeShipping = method === "courier" && freeShippingMin > 0 && subtotal - discount >= freeShippingMin;
  const effectiveShipping = freeShipping ? 0 : shippingCost;
  const tax = taxPercent > 0 ? Math.round(((subtotal - discount) * taxPercent) / 100) : 0;
  const grandTotal = Math.max(0, subtotal - discount + effectiveShipping + tax);

  const groupedMethods = useMemo(() => {
    const map = new Map<string, MethodOption[]>();
    for (const item of methods) {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group)!.push(item);
    }
    return [...map.entries()];
  }, [methods]);

  function chooseAddress(id: string) {
    setAddressId(id);
    if (id === "new") return;
    const selected = addresses.find((item) => String(item.id) === id);
    if (!selected) return;
    setRecipient(selected.recipient_name);
    setPhone(selected.phone);
    setProvince(selected.province_name ?? "");
    setCity(selected.city_name ?? "");
    setDistrictId(selected.district_id ?? "");
    setDistrictName(selected.district_name ?? "");
    setPostalCode(selected.postal_code ?? "");
    setAddress(selected.address);
    setRates([]);
    setSelectedRate(null);
  }

  async function searchDestination() {
    if (query.trim().length < 3) { toast.error("Masukkan minimal 3 karakter."); return; }
    setSearching(true);
    setRatesError(null);
    try {
      const response = await fetch(`/api/shipping/search?q=${encodeURIComponent(query)}`);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Gagal mencari kecamatan.");
      setResults(json.data ?? []);
      if (!json.data?.length) toast.info("Kecamatan tidak ditemukan. Coba kata kunci lain.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mencari kecamatan.");
    } finally {
      setSearching(false);
    }
  }

  async function loadRates(destination: Destination) {
    setDistrictId(destination.id);
    setDistrictName(`${destination.district_name}, ${destination.city_name}`);
    setProvince(destination.province_name);
    setCity(destination.city_name);
    setPostalCode(destination.zip_code);
    setResults([]);
    setQuery(destination.label);
    setRatesLoading(true);
    setRatesError(null);
    setSelectedRate(null);
    try {
      const response = await fetch(`/api/shipping/rates?destination=${encodeURIComponent(destination.id)}&weight=${weight}`);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? "Gagal menghitung ongkir.");
      setRates(json.options ?? []);
      if (!json.options?.length) setRatesError("Tidak ada layanan pengiriman untuk tujuan ini.");
    } catch (error) {
      setRatesError(error instanceof Error ? error.message : "Gagal menghitung ongkir.");
    } finally {
      setRatesLoading(false);
    }
  }

  async function applyCoupon() {
    if (!coupon.trim()) return;
    setCouponLoading(true);
    const result = await applyCouponAction(coupon);
    setCouponLoading(false);
    if (result?.ok && result.discount != null) {
      setCouponApplied({ code: result.couponCode ?? coupon.toUpperCase(), discount: result.discount });
      toast.success(result.message ?? "Kupon diterapkan.");
    } else {
      setCouponApplied(null);
      toast.error(result?.message ?? "Kupon tidak valid.");
    }
  }

  return (
    <form action={action} className="grid gap-10 lg:grid-cols-[1fr_26rem]">
      <input type="hidden" name="shipping_method" value={method} />
      <input type="hidden" name="district_id" value={districtId} />
      <input type="hidden" name="district_name" value={districtName} />
      <input type="hidden" name="province_name" value={province} />
      <input type="hidden" name="city_name" value={city} />
      <input type="hidden" name="postal_code" value={postalCode} />
      <input type="hidden" name="courier" value={method === "courier" ? selectedRate?.courier ?? "" : ""} />
      <input type="hidden" name="service" value={method === "courier" ? selectedRate?.service ?? "" : ""} />
      <input type="hidden" name="coupon_code" value={couponApplied?.code ?? ""} />
      <input type="hidden" name="payment_method" value={paymentMethod} />

      <div className="space-y-8">
        <FormAlert message={state?.message} />

        {!user && (
          <div className="border border-gold/25 bg-gold/5 px-4 py-3 text-sm">
            Sudah punya akun? <Link href="/login?redirect=/checkout" className="font-semibold underline">Masuk</Link> agar alamat dan pesanan tersimpan otomatis.
          </div>
        )}

        <section>
          <div className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-ink text-[0.62rem] text-cream">1</span><h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Informasi Kontak</h2></div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="recipient_name">Nama penerima</Label>
              <Input id="recipient_name" name="recipient_name" value={recipient} onChange={(e) => setRecipient(e.target.value)} required className="mt-1.5" />
              <FieldError message={state?.errors?.recipient_name} />
            </div>
            <div>
              <Label htmlFor="phone">Nomor telepon</Label>
              <Input id="phone" name="phone" value={phone} onChange={(e) => setPhone(e.target.value)} required className="mt-1.5" placeholder="08xxxxxxxxxx" />
              <FieldError message={state?.errors?.phone} />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1.5" />
              <FieldError message={state?.errors?.email} />
            </div>
          </div>
        </section>

        <section>
          <div className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-ink text-[0.62rem] text-cream">2</span><h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Metode Pengiriman</h2></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={() => setMethod("courier")} className={cn("flex items-start gap-3 border p-4 text-left", method === "courier" ? "border-ink bg-white" : "border-ink/15 bg-white/40")}>
              <Truck className="mt-0.5 size-5 text-gold-dark" />
              <span><span className="block text-sm font-semibold">Kirim ke alamat</span><span className="mt-1 block text-xs text-muted">Dihitung via RajaOngkir</span></span>
              {method === "courier" && <Check className="ml-auto size-4 text-success" />}
            </button>
            <button type="button" onClick={() => { setMethod("pickup"); setSelectedRate(null); }} className={cn("flex items-start gap-3 border p-4 text-left", method === "pickup" ? "border-ink bg-white" : "border-ink/15 bg-white/40")}>
              <Store className="mt-0.5 size-5 text-gold-dark" />
              <span><span className="block text-sm font-semibold">Ambil di toko</span><span className="mt-1 block text-xs text-muted">Gratis, siap 1×24 jam</span></span>
              {method === "pickup" && <Check className="ml-auto size-4 text-success" />}
            </button>
          </div>

          {user && addresses.length > 0 && (
            <div className="mt-4">
              <Label htmlFor="address_id">Gunakan alamat tersimpan</Label>
              <select id="address_id" value={addressId} onChange={(e) => chooseAddress(e.target.value)} className="mt-1.5 h-11 w-full border border-ink/15 bg-white px-3 text-sm">
                {addresses.map((item) => <option key={item.id} value={item.id}>{item.label} — {item.recipient_name}, {item.district_name ?? item.city_name}</option>)}
                <option value="new">+ Alamat baru</option>
              </select>
            </div>
          )}

          {method === "pickup" ? (
            <div className="mt-4 border border-ink/10 bg-white p-4 text-sm">
              <p className="flex items-center gap-2 font-semibold"><MapPin className="size-4 text-gold-dark" /> Ambil di ZMSTORE Flagship Store</p>
              <p className="mt-2 text-muted">{storeAddress}</p>
              <p className="mt-1 text-xs text-muted">Tunjukkan nomor pesanan saat mengambil. Pesanan disiapkan dalam 1×24 jam setelah pembayaran.</p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div>
                <Label>Cari kecamatan tujuan</Label>
                <div className="mt-1.5 flex gap-2">
                  <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Contoh: Kebayoran Baru / 12190" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void searchDestination(); } }} />
                  <button type="button" onClick={() => void searchDestination()} className="flex h-11 w-11 shrink-0 items-center justify-center bg-ink text-cream" aria-label="Cari kecamatan">
                    {searching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}
                  </button>
                </div>
                <FieldError message={state?.errors?.district_id} />
                {results.length > 0 && (
                  <div className="mt-2 border border-ink/10 bg-white shadow-sm">
                    {results.map((destination) => (
                      <button key={destination.id} type="button" onClick={() => void loadRates(destination)} className="block w-full border-b border-ink/5 px-4 py-3 text-left text-sm last:border-0 hover:bg-sand">
                        <span className="font-medium">{destination.district_name}, {destination.city_name}</span>
                        <span className="ml-2 text-xs text-muted">{destination.province_name} {destination.zip_code}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="address">Alamat lengkap</Label>
                <Textarea id="address" name="address" value={address} onChange={(e) => setAddress(e.target.value)} required minLength={10} className="mt-1.5" placeholder="Nama jalan, nomor rumah, RT/RW, patokan…" />
                <FieldError message={state?.errors?.address} />
              </div>

              {districtId && (
                <div>
                  <div className="flex items-center justify-between"><Label>Layanan pengiriman</Label><span className="text-[0.65rem] text-muted">Berat {weight} g</span></div>
                  {ratesLoading && <p className="mt-2 flex items-center gap-2 text-sm text-muted"><Loader2 className="size-4 animate-spin" /> Menghitung ongkir…</p>}
                  {ratesError && <p className="mt-2 text-sm text-danger">{ratesError}</p>}
                  <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                    {rates.map((rate) => (
                      <button
                        key={`${rate.courier}-${rate.service}`}
                        type="button"
                        onClick={() => { setSelectedRate(rate); if (!rate) return; }}
                        className={cn("flex w-full items-center justify-between gap-3 border px-4 py-3 text-left", selectedRate?.courier === rate.courier && selectedRate?.service === rate.service ? "border-ink bg-white" : "border-ink/15 bg-white/50 hover:border-ink/40")}
                      >
                        <span><span className="block text-sm font-semibold">{rate.courierName} — {rate.service}</span><span className="text-xs text-muted">{rate.description} · {rate.etd}</span></span>
                        <span className="text-sm font-semibold">{formatRupiah(rate.cost)}</span>
                      </button>
                    ))}
                  </div>
                  <FieldError message={state?.errors?.courier} />
                </div>
              )}
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-ink text-[0.62rem] text-cream">3</span><h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Metode Pembayaran</h2></div>
          {!midtransConfigured && (
            <div className="mt-4 border border-amber-600/25 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
              Midtrans belum dikonfigurasi di server. Pesanan tetap dapat dibuat, tetapi tautan pembayaran baru tersedia setelah admin mengisi <code>MIDTRANS_SERVER_KEY</code>.
            </div>
          )}
          <div className="mt-4 space-y-5">
            {groupedMethods.map(([group, items]) => (
              <div key={group}>
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-muted">{group}</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {items.map((item) => (
                    <button key={item.id} type="button" onClick={() => setPaymentMethod(item.id)} className={cn("flex items-center justify-between gap-2 border px-3 py-2.5 text-left", paymentMethod === item.id ? "border-ink bg-white" : "border-ink/15 bg-white/40 hover:border-ink/40")}>
                      <span><span className="block text-xs font-semibold">{item.label}</span><span className="mt-0.5 block text-[0.62rem] leading-snug text-muted">{item.description}</span></span>
                      {paymentMethod === item.id && <Check className="size-4 shrink-0 text-success" />}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <FieldError message={state?.errors?.payment_method} />
        </section>

        <section>
          <div className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-full bg-ink text-[0.62rem] text-cream">4</span><h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Catatan Pesanan</h2></div>
          <Textarea name="notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-4" placeholder="Catatan untuk penjual atau kurir (opsional)" maxLength={1000} />
          {user && (
            <label className="mt-3 flex items-center gap-2 text-sm text-ink-soft">
              <input type="checkbox" name="save_address" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="size-4 accent-ink" />
              Simpan alamat ini untuk pesanan berikutnya
            </label>
          )}
        </section>
      </div>

      <aside className="h-fit border border-ink/10 bg-white lg:sticky lg:top-24">
        <div className="border-b border-ink/10 px-5 py-4"><h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Pesanan Kamu</h2></div>
        <div className="max-h-64 divide-y divide-ink/5 overflow-y-auto px-5">
          {lines.map((line) => (
            <div key={line.key} className="flex gap-3 py-3">
              <div className="relative size-14 shrink-0 overflow-hidden bg-sand">
                {line.image && <SafeImage src={line.image} alt={line.name} fill sizes="56px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">{line.name}</p>
                {line.variantLabel && <p className="text-[0.62rem] text-muted">{line.variantLabel}</p>}
                <p className="text-[0.62rem] text-muted">{line.quantity} × {formatRupiah(line.unitPrice)}</p>
              </div>
              <p className="text-xs font-semibold">{formatRupiah(line.lineTotal)}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-ink/10 px-5 py-4">
          <label className="flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em]"><TicketPercent className="size-4 text-gold-dark" /> Kupon</label>
          <div className="mt-2 flex gap-2">
            <Input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} placeholder="KODE KUPON" className="h-9 text-xs" />
            <button type="button" onClick={() => void applyCoupon()} disabled={couponLoading || !coupon.trim()} className="h-9 shrink-0 bg-sand px-3 text-[0.65rem] font-semibold uppercase tracking-[0.08em] hover:bg-sand-dark disabled:opacity-50">
              {couponLoading ? <Loader2 className="size-3.5 animate-spin" /> : "Pakai"}
            </button>
          </div>
          {couponApplied && <p className="mt-2 text-[0.68rem] text-success">{couponApplied.code} diterapkan — hemat {formatRupiah(couponApplied.discount)}</p>}
        </div>

        <dl className="space-y-2.5 border-t border-ink/10 px-5 py-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatRupiah(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-success"><dt>Diskon</dt><dd>−{formatRupiah(discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Pengiriman</dt><dd>{method === "pickup" ? "Gratis" : selectedRate ? (freeShipping ? "Gratis" : formatRupiah(selectedRate.cost)) : "Pilih layanan"}</dd></div>
          {taxPercent > 0 && <div className="flex justify-between"><dt className="text-muted">PPN {taxPercent}%</dt><dd>{formatRupiah(tax)}</dd></div>}
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatRupiah(grandTotal)}</dd></div>
        </dl>

        <div className="border-t border-ink/10 p-5">
          <SubmitButton size="lg" className="w-full" pendingText="Membuat pesanan…">Buat Pesanan</SubmitButton>
          <p className="mt-3 text-center text-[0.62rem] leading-relaxed text-muted">
            Dengan membuat pesanan, kamu menyetujui <Link href="/terms" className="underline">syarat & ketentuan</Link>. Total dihitung ulang di server.
          </p>
        </div>
      </aside>
    </form>
  );
}
