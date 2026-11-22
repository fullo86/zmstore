"use client";

import { useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAddressAction, saveAddressAction, setDefaultAddressAction } from "@/actions/account";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface AddressItem {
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

function AddressForm({ address, compact = false }: { address?: AddressItem; compact?: boolean }) {
  const [state, action] = useActionState(saveAddressAction, initialActionState);
  return (
    <form action={action} className={cn("space-y-4", compact && "mt-3 border-t border-ink/10 pt-3")}>
      {address && <input type="hidden" name="id" value={address.id} />}
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Label alamat</Label>
          <Input name="label" defaultValue={address?.label ?? "Rumah"} required className="mt-1.5" placeholder="Rumah / Kantor" />
          <FieldError message={state?.errors?.label} />
        </div>
        <div>
          <Label>Nama penerima</Label>
          <Input name="recipient_name" defaultValue={address?.recipient_name} required className="mt-1.5" />
          <FieldError message={state?.errors?.recipient_name} />
        </div>
        <div>
          <Label>Nomor telepon</Label>
          <Input name="phone" defaultValue={address?.phone} required className="mt-1.5" />
          <FieldError message={state?.errors?.phone} />
        </div>
        <div>
          <Label>Kode pos</Label>
          <Input name="postal_code" defaultValue={address?.postal_code ?? ""} className="mt-1.5" />
        </div>
        <div>
          <Label>Kota / Kabupaten</Label>
          <Input name="city_name" defaultValue={address?.city_name ?? ""} className="mt-1.5" />
        </div>
        <div>
          <Label>Provinsi</Label>
          <Input name="province_name" defaultValue={address?.province_name ?? ""} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>Kecamatan (ID RajaOngkir)</Label>
          <Input name="district_id" defaultValue={address?.district_id ?? ""} className="mt-1.5" placeholder="Contoh: 1507" />
          <p className="mt-1 text-[0.65rem] text-muted">Opsional. Digunakan untuk menghitung ongkir otomatis saat checkout.</p>
        </div>
        <div className="sm:col-span-2">
          <Label>Alamat lengkap</Label>
          <Textarea name="address" defaultValue={address?.address} required minLength={10} className="mt-1.5" />
          <FieldError message={state?.errors?.address} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_default" defaultChecked={address?.is_default} className="size-4 accent-ink" /> Jadikan alamat utama
      </label>
      <SubmitButton size="sm">{address ? "Simpan Perubahan" : "Tambah Alamat"}</SubmitButton>
    </form>
  );
}

export function AddressManager({ addresses }: { addresses: AddressItem[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function run(fn: () => Promise<{ ok: boolean; message?: string } | null>) {
    startTransition(async () => {
      const result = await fn();
      if (result?.ok) { toast.success(result.message ?? "Berhasil."); router.refresh(); }
      else toast.error(result?.message ?? "Gagal memproses alamat.");
    });
  }

  return (
    <div className="space-y-5">
      {addresses.map((address) => (
        <div key={address.id} className="border border-ink/10 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold"><MapPin className="size-4 text-gold-dark" /> {address.label} {address.is_default && <span className="border border-gold/30 bg-gold/10 px-2 py-0.5 text-[0.55rem] uppercase tracking-widest text-gold-dark">Utama</span>}</p>
              <p className="mt-2 text-sm">{address.recipient_name} · {address.phone}</p>
              <p className="mt-1 max-w-xl text-sm text-muted">{address.address}</p>
              <p className="text-sm text-muted">{[address.district_name, address.city_name, address.province_name, address.postal_code].filter(Boolean).join(", ")}</p>
            </div>
            <div className="flex gap-2">
              {!address.is_default && (
                <button disabled={pending} onClick={() => run(() => setDefaultAddressAction(address.id))} className="flex items-center gap-1 border border-ink/15 px-3 py-2 text-[0.62rem] uppercase tracking-[0.1em] hover:border-ink" type="button">
                  <Star className="size-3" /> Utamakan
                </button>
              )}
              <button disabled={pending} onClick={() => { if (window.confirm("Hapus alamat ini?")) run(() => deleteAddressAction(address.id)); }} className="flex size-9 items-center justify-center border border-ink/15 text-muted hover:border-danger hover:text-danger" type="button" aria-label="Hapus alamat">
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
          <details className="mt-4">
            <summary className="cursor-pointer text-[0.65rem] uppercase tracking-[0.12em] text-gold-dark">Edit alamat</summary>
            <AddressForm address={address} compact />
          </details>
        </div>
      ))}

      <details className="border border-dashed border-ink/20 bg-white/50 p-5" open={!addresses.length}>
        <summary className="flex cursor-pointer list-none items-center gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden"><Plus className="size-4" /> Tambah alamat baru</summary>
        <div className="mt-4"><AddressForm /></div>
      </details>
    </div>
  );
}
