"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveStaffAction, saveSettingsAction } from "@/actions/admin/system";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { StoreSettings } from "@/lib/settings";

export interface StaffFormValues {
  id?: number;
  name: string;
  email: string;
  phone: string | null;
  role_id: number;
  status: "active" | "inactive" | "banned";
}

export function StaffForm({
  staff,
  roles,
  onDone,
}: {
  staff?: StaffFormValues;
  roles: { id: number; name: string; label: string }[];
  onDone?: () => void;
}) {
  const router = useRouter();
  const [state, action] = useActionState(saveStaffAction, initialActionState);

  useEffect(() => {
    if (state?.ok) {
      router.refresh();
      onDone?.();
    }
  }, [state, router, onDone]);

  return (
    <form action={action} className="space-y-4">
      {staff?.id && <input type="hidden" name="id" value={staff.id} />}
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Nama</Label>
          <Input name="name" defaultValue={staff?.name} required className="mt-1.5" />
          <FieldError message={state?.errors?.name} />
        </div>
        <div>
          <Label>Email</Label>
          <Input name="email" type="email" defaultValue={staff?.email} required className="mt-1.5" />
          <FieldError message={state?.errors?.email} />
        </div>
        <div>
          <Label>Telepon</Label>
          <Input name="phone" defaultValue={staff?.phone ?? ""} className="mt-1.5" />
        </div>
        <div>
          <Label>Role</Label>
          <Select name="role_id" defaultValue={staff?.role_id ? String(staff.role_id) : ""} required className="mt-1.5">
            <option value="">Pilih role</option>
            {roles.map((role) => <option key={role.id} value={role.id}>{role.label}</option>)}
          </Select>
          <FieldError message={state?.errors?.role_id} />
        </div>
        <div>
          <Label>Status</Label>
          <Select name="status" defaultValue={staff?.status ?? "active"} className="mt-1.5">
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
            <option value="banned">Diblokir</option>
          </Select>
        </div>
        <div>
          <Label>{staff ? "Password baru (opsional)" : "Password"}</Label>
          <Input name="password" type="password" minLength={8} required={!staff} className="mt-1.5" placeholder="••••••••" />
          <FieldError message={state?.errors?.password} />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <SubmitButton size="sm" pendingText="Menyimpan…">{staff ? "Simpan Staf" : "Tambah Staf"}</SubmitButton>
        {onDone && <button type="button" onClick={onDone} className="text-xs text-muted underline">Batal</button>}
      </div>
    </form>
  );
}

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <section className="border border-ink/10 bg-white p-5">
      <h3 className="text-xs font-semibold uppercase tracking-[0.14em]">{title}</h3>
      {description && <p className="mt-1 text-xs text-muted">{description}</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">{children}</div>
    </section>
  );
}

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const router = useRouter();
  const [state, action] = useActionState(saveSettingsAction, initialActionState);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="space-y-4">
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />

      <Section title="Identitas Toko">
        <div>
          <Label>Nama toko</Label>
          <Input name="store_name" defaultValue={settings.store_name} required className="mt-1.5" />
          <FieldError message={state?.errors?.store_name} />
        </div>
        <div>
          <Label>Tagline</Label>
          <Input name="store_tagline" defaultValue={settings.store_tagline} className="mt-1.5" />
        </div>
        <div>
          <Label>Email toko</Label>
          <Input name="store_email" type="email" defaultValue={settings.store_email} required className="mt-1.5" />
          <FieldError message={state?.errors?.store_email} />
        </div>
        <div>
          <Label>Telepon</Label>
          <Input name="store_phone" defaultValue={settings.store_phone} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>Alamat toko</Label>
          <Textarea name="store_address" defaultValue={settings.store_address} rows={2} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>Deskripsi toko</Label>
          <Textarea name="store_description" defaultValue={settings.store_description} rows={3} className="mt-1.5" />
        </div>
      </Section>

      <Section title="Media Sosial">
        <div>
          <Label>Instagram</Label>
          <Input name="instagram_url" defaultValue={settings.instagram_url} className="mt-1.5" />
        </div>
        <div>
          <Label>Facebook</Label>
          <Input name="facebook_url" defaultValue={settings.facebook_url} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>TikTok</Label>
          <Input name="tiktok_url" defaultValue={settings.tiktok_url} className="mt-1.5" />
        </div>
      </Section>

      <Section title="Pengiriman & Pajak">
        <div>
          <Label>Origin district ID (RajaOngkir)</Label>
          <Input name="origin_district_id" defaultValue={settings.origin_district_id} className="mt-1.5" />
        </div>
        <div>
          <Label>Label origin</Label>
          <Input name="origin_label" defaultValue={settings.origin_label} className="mt-1.5" />
        </div>
        <div>
          <Label>Kurir default</Label>
          <Input name="default_courier" defaultValue={settings.default_courier} className="mt-1.5" />
        </div>
        <div>
          <Label>Minimal gratis ongkir (Rp)</Label>
          <Input name="free_shipping_min" type="number" min={0} defaultValue={settings.free_shipping_min} className="mt-1.5" />
        </div>
        <div>
          <Label>PPN (%)</Label>
          <Input name="tax_percent" type="number" min={0} max={100} defaultValue={settings.tax_percent} className="mt-1.5" />
        </div>
        <div>
          <Label>Aktifkan PPN</Label>
          <Select name="tax_enabled" defaultValue={settings.tax_enabled} className="mt-1.5">
            <option value="false">Tidak</option>
            <option value="true">Ya</option>
          </Select>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="shipping_enabled" defaultChecked={settings.shipping_enabled === "true"} className="size-4 accent-ink" /> Pengiriman aktif
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="cod_enabled" defaultChecked={settings.cod_enabled === "true"} className="size-4 accent-ink" /> COD aktif
        </label>
      </Section>

      <Section title="Pembayaran & SEO">
        <div className="sm:col-span-2">
          <Label>Metode pembayaran aktif (opsional)</Label>
          <Textarea name="enabled_payment_methods" defaultValue={settings.enabled_payment_methods} rows={2} className="mt-1.5" placeholder="bca_va,bni_va,qris,gopay" />
          <p className="mt-1 text-[0.65rem] text-muted">Kosongkan untuk memakai semua metode default Midtrans.</p>
        </div>
        <div>
          <Label>SEO title</Label>
          <Input name="seo_title" defaultValue={settings.seo_title} className="mt-1.5" />
        </div>
        <div>
          <Label>SEO description</Label>
          <Input name="seo_description" defaultValue={settings.seo_description} className="mt-1.5" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="payment_enabled" defaultChecked={settings.payment_enabled === "true"} className="size-4 accent-ink" /> Pembayaran online aktif
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="maintenance_mode" defaultChecked={settings.maintenance_mode === "true"} className="size-4 accent-ink" /> Mode maintenance
        </label>
      </Section>

      <Section title="Email & Notifikasi">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="require_email_verification" defaultChecked={settings.require_email_verification === "true"} className="size-4 accent-ink" /> Wajib verifikasi email sebelum checkout
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="notify_admin_new_order" defaultChecked={settings.notify_admin_new_order === "true"} className="size-4 accent-ink" /> Kirim notifikasi pesanan & pembayaran ke email toko
        </label>
        <p className="text-[0.65rem] text-muted sm:col-span-2">
          Guest checkout tidak terpengaruh. Notifikasi admin dikirim ke email toko di atas.
        </p>
      </Section>

      <SubmitButton pendingText="Menyimpan pengaturan…">Simpan Pengaturan</SubmitButton>
    </form>
  );
}
