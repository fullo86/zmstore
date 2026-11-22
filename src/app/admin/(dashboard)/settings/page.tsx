import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { hasMidtransConfig } from "@/lib/midtrans";
import { PageHeader } from "@/components/admin/admin-ui";
import { SettingsForm } from "@/components/admin/system-forms";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Pengaturan" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdmin("settings.manage");
  const settings = await getStoreSettings();
  const midtransReady = hasMidtransConfig();

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Pengaturan Toko" description="Identitas, pengiriman, pajak, pembayaran, dan SEO." />

      <div className="mb-4 flex flex-wrap items-center gap-2 border border-ink/10 bg-white px-4 py-3 text-xs">
        <span className="text-muted">Status integrasi:</span>
        <Badge variant={midtransReady ? "success" : "warning"}>Midtrans {midtransReady ? "aktif" : "belum dikonfigurasi"}</Badge>
        <Badge variant={settings.shipping_enabled === "true" ? "success" : "default"}>Pengiriman {settings.shipping_enabled === "true" ? "aktif" : "nonaktif"}</Badge>
        <Badge variant={settings.maintenance_mode === "true" ? "danger" : "success"}>{settings.maintenance_mode === "true" ? "Mode maintenance" : "Toko online"}</Badge>
      </div>

      <SettingsForm settings={settings} />
    </div>
  );
}
