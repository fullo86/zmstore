import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Banner } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { toggleBannerAction, deleteBannerAction } from "@/actions/admin/marketing";
import { PageHeader } from "@/components/admin/admin-ui";
import { BannerForm } from "@/components/admin/marketing-forms";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Banner" };
export const dynamic = "force-dynamic";

const POSITION_LABELS: Record<string, string> = { hero: "Hero", promo: "Promo", popup: "Popup" };

export default async function AdminBannersPage() {
  await requireAdmin("banners.manage");
  const banners = await Banner.findAll({ order: [["position", "ASC"], ["display_order", "ASC"]] });

  return (
    <div>
      <PageHeader title="Banner" description={`${banners.length} banner. Kelola konten visual beranda.`} />

      <details className="mb-4 border border-ink/10 bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] [&::-webkit-details-marker]:hidden">
          <Plus className="size-4" /> Buat Banner
        </summary>
        <div className="border-t border-ink/10 p-5"><BannerForm /></div>
      </details>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {banners.map((banner) => (
          <article key={banner.id} className="border border-ink/10 bg-white">
            <div className="relative aspect-[16/9] overflow-hidden bg-sand">
              <SafeImage src={banner.image} alt={banner.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
              <div className="absolute left-2 top-2 flex gap-1.5">
                <Badge variant="dark">{POSITION_LABELS[banner.position] ?? banner.position}</Badge>
                <Badge variant={banner.is_active ? "success" : "default"}>{banner.is_active ? "Aktif" : "Nonaktif"}</Badge>
              </div>
            </div>
            <div className="p-4">
              {banner.badge && <p className="text-[0.58rem] uppercase tracking-[0.16em] text-gold-dark">{banner.badge}</p>}
              <h3 className="mt-1 font-display text-lg leading-tight">{banner.title}</h3>
              {banner.subtitle && <p className="mt-1 line-clamp-2 text-xs text-muted">{banner.subtitle}</p>}
              <p className="mt-2 text-[0.6rem] text-muted">
                Urutan {banner.display_order} · {banner.starts_at ? formatDate(banner.starts_at) : "Tanpa mulai"} – {banner.expires_at ? formatDate(banner.expires_at) : "Tanpa akhir"}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-ink/10 pt-3">
                <AdminActionButton action={toggleBannerAction.bind(null, banner.id)} label={banner.is_active ? "Nonaktifkan" : "Aktifkan"} variant="soft" size="sm" className="h-8 px-2.5 text-[0.6rem]" />
                <AdminActionButton
                  action={deleteBannerAction.bind(null, banner.id)}
                  label="Hapus"
                  variant="danger"
                  size="sm"
                  className="h-8 px-2.5 text-[0.6rem]"
                  confirmMessage={`Hapus banner "${banner.title}"?`}
                />
              </div>
              <details className="mt-2">
                <summary className="cursor-pointer text-[0.6rem] uppercase tracking-[0.1em] text-gold-dark [&::-webkit-details-marker]:hidden">Edit banner</summary>
                <div className="mt-3 border-t border-ink/10 pt-3">
                  <BannerForm
                    banner={{
                      id: banner.id,
                      title: banner.title,
                      subtitle: banner.subtitle,
                      description: banner.description,
                      image: banner.image,
                      mobile_image: banner.mobile_image,
                      cta_text: banner.cta_text,
                      cta_url: banner.cta_url,
                      badge: banner.badge,
                      position: banner.position,
                      background_color: banner.background_color,
                      display_order: banner.display_order,
                      is_active: banner.is_active,
                      starts_at: banner.starts_at,
                      expires_at: banner.expires_at,
                    }}
                  />
                </div>
              </details>
            </div>
          </article>
        ))}
        {!banners.length && <p className="col-span-full border border-dashed border-ink/15 bg-white/50 px-4 py-10 text-center text-sm text-muted">Belum ada banner.</p>}
      </div>
    </div>
  );
}
