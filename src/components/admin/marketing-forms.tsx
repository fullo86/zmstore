"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveCouponAction, saveBannerAction } from "@/actions/admin/marketing";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { ImageUpload } from "@/components/admin/image-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toDateTimeLocal, formatRupiah } from "@/lib/utils";

export interface CouponFormValues {
  id?: number;
  code: string;
  description: string | null;
  discount_type: "percentage" | "fixed";
  value: number;
  min_purchase: number;
  max_discount: number | null;
  usage_limit: number | null;
  per_customer_limit: number;
  starts_at: Date | string | null;
  expires_at: Date | string | null;
  is_active: boolean;
}

export function CouponForm({ coupon, onDone }: { coupon?: CouponFormValues; onDone?: () => void }) {
  const router = useRouter();
  const [state, action] = useActionState(saveCouponAction, initialActionState);

  useEffect(() => {
    if (state?.ok) {
      router.refresh();
      onDone?.();
    }
  }, [state, router, onDone]);

  return (
    <form action={action} className="space-y-4">
      {coupon?.id && <input type="hidden" name="id" value={coupon.id} />}
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Kode kupon</Label>
          <Input name="code" defaultValue={coupon?.code} required className="mt-1.5 font-mono uppercase" placeholder="HEMAT20" />
          <FieldError message={state?.errors?.code} />
        </div>
        <div>
          <Label>Tipe diskon</Label>
          <Select name="discount_type" defaultValue={coupon?.discount_type ?? "percentage"} className="mt-1.5">
            <option value="percentage">Persentase (%)</option>
            <option value="fixed">Nominal (Rp)</option>
          </Select>
        </div>
        <div>
          <Label>Nilai diskon</Label>
          <Input name="value" type="number" min={1} step={100} defaultValue={coupon?.value ?? ""} required className="mt-1.5" />
          <FieldError message={state?.errors?.value} />
        </div>
        <div>
          <Label>Minimal belanja (Rp)</Label>
          <Input name="min_purchase" type="number" min={0} step={1000} defaultValue={coupon?.min_purchase ?? 0} className="mt-1.5" />
        </div>
        <div>
          <Label>Maksimal diskon (Rp, opsional)</Label>
          <Input name="max_discount" type="number" min={0} step={1000} defaultValue={coupon?.max_discount ?? ""} className="mt-1.5" />
        </div>
        <div>
          <Label>Batas pemakaian total (opsional)</Label>
          <Input name="usage_limit" type="number" min={1} defaultValue={coupon?.usage_limit ?? ""} className="mt-1.5" />
        </div>
        <div>
          <Label>Batas per pelanggan</Label>
          <Input name="per_customer_limit" type="number" min={1} defaultValue={coupon?.per_customer_limit ?? 1} className="mt-1.5" />
        </div>
        <div>
          <Label>Mulai (opsional)</Label>
          <Input name="starts_at" type="datetime-local" defaultValue={toDateTimeLocal(coupon?.starts_at)} className="mt-1.5" />
        </div>
        <div>
          <Label>Berakhir (opsional)</Label>
          <Input name="expires_at" type="datetime-local" defaultValue={toDateTimeLocal(coupon?.expires_at)} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>Deskripsi</Label>
          <Input name="description" defaultValue={coupon?.description ?? ""} maxLength={255} className="mt-1.5" />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={coupon?.is_active ?? true} value="true" className="size-4 accent-ink" /> Aktif
      </label>
      <div className="flex items-center gap-2">
        <SubmitButton size="sm" pendingText="Menyimpan…">{coupon?.id ? "Simpan Kupon" : "Buat Kupon"}</SubmitButton>
        {onDone && <button type="button" onClick={onDone} className="text-xs text-muted underline">Batal</button>}
      </div>
      {coupon && (
        <p className="text-[0.65rem] text-muted">
          Nilai saat ini: {coupon.discount_type === "percentage" ? `${coupon.value}%` : formatRupiah(coupon.value)}
        </p>
      )}
    </form>
  );
}

export interface BannerFormValues {
  id?: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  image: string;
  mobile_image: string | null;
  cta_text: string | null;
  cta_url: string | null;
  badge: string | null;
  position: "hero" | "promo" | "popup";
  background_color: string | null;
  display_order: number;
  is_active: boolean;
  starts_at: Date | string | null;
  expires_at: Date | string | null;
}

export function BannerForm({ banner, onDone }: { banner?: BannerFormValues; onDone?: () => void }) {
  const router = useRouter();
  const [state, action] = useActionState(saveBannerAction, initialActionState);

  useEffect(() => {
    if (state?.ok) {
      router.refresh();
      onDone?.();
    }
  }, [state, router, onDone]);

  return (
    <form action={action} className="space-y-4">
      {banner?.id && <input type="hidden" name="id" value={banner.id} />}
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Judul</Label>
          <Input name="title" defaultValue={banner?.title} required className="mt-1.5" />
          <FieldError message={state?.errors?.title} />
        </div>
        <div>
          <Label>Posisi</Label>
          <Select name="position" defaultValue={banner?.position ?? "hero"} className="mt-1.5">
            <option value="hero">Hero (beranda atas)</option>
            <option value="promo">Promo (tengah)</option>
            <option value="popup">Popup</option>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <ImageUpload
            name="image"
            label="Gambar banner"
            defaultValue={banner?.image ?? ""}
            error={state?.errors?.image}
          />
        </div>
        <div className="sm:col-span-2">
          <ImageUpload
            name="mobile_image"
            label="Gambar banner mobile (opsional)"
            defaultValue={banner?.mobile_image ?? ""}
            error={state?.errors?.mobile_image}
          />
        </div>
        <div>
          <Label>Badge / label kecil</Label>
          <Input name="badge" defaultValue={banner?.badge ?? ""} maxLength={60} className="mt-1.5" />
        </div>
        <div>
          <Label>Teks tombol</Label>
          <Input name="cta_text" defaultValue={banner?.cta_text ?? ""} maxLength={60} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>URL tombol</Label>
          <Input name="cta_url" defaultValue={banner?.cta_url ?? ""} maxLength={500} className="mt-1.5" placeholder="/shop" />
        </div>
        <div className="sm:col-span-2">
          <Label>Subjudul</Label>
          <Input name="subtitle" defaultValue={banner?.subtitle ?? ""} maxLength={255} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>Deskripsi</Label>
          <Textarea name="description" defaultValue={banner?.description ?? ""} className="mt-1.5" rows={2} />
        </div>
        <div>
          <Label>Urutan tampil</Label>
          <Input name="display_order" type="number" min={0} defaultValue={banner?.display_order ?? 0} className="mt-1.5" />
        </div>
        <div>
          <Label>Warna latar (opsional)</Label>
          <Input name="background_color" defaultValue={banner?.background_color ?? ""} className="mt-1.5" placeholder="#efe7db" />
        </div>
        <div>
          <Label>Mulai (opsional)</Label>
          <Input name="starts_at" type="datetime-local" defaultValue={toDateTimeLocal(banner?.starts_at)} className="mt-1.5" />
        </div>
        <div>
          <Label>Berakhir (opsional)</Label>
          <Input name="expires_at" type="datetime-local" defaultValue={toDateTimeLocal(banner?.expires_at)} className="mt-1.5" />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={banner?.is_active ?? true} value="true" className="size-4 accent-ink" /> Aktif
      </label>
      <div className="flex items-center gap-2">
        <SubmitButton size="sm" pendingText="Menyimpan…">{banner?.id ? "Simpan Banner" : "Buat Banner"}</SubmitButton>
        {onDone && <button type="button" onClick={onDone} className="text-xs text-muted underline">Batal</button>}
      </div>
    </form>
  );
}
