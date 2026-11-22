import type { Metadata } from "next";
import { Plus, TicketPercent } from "lucide-react";
import { Coupon } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { toggleCouponAction, deleteCouponAction } from "@/actions/admin/marketing";
import { PageHeader, TableShell } from "@/components/admin/admin-ui";
import { CouponForm } from "@/components/admin/marketing-forms";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Kupon" };
export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  await requireAdmin("coupons.manage");
  const coupons = await Coupon.findAll({ order: [["created_at", "DESC"]] });

  return (
    <div>
      <PageHeader title="Kupon" description={`${coupons.length} kupon diskon.`} />

      <details className="mb-4 border border-ink/10 bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] [&::-webkit-details-marker]:hidden">
          <Plus className="size-4" /> Buat Kupon
        </summary>
        <div className="border-t border-ink/10 p-5"><CouponForm /></div>
      </details>

      <TableShell>
        <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
          <tr>
            <th className="px-4 py-3 font-semibold">Kode</th>
            <th className="px-4 py-3 font-semibold">Diskon</th>
            <th className="px-4 py-3 font-semibold">Min. Belanja</th>
            <th className="px-4 py-3 font-semibold">Pemakaian</th>
            <th className="px-4 py-3 font-semibold">Periode</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/5">
          {coupons.map((coupon) => (
            <tr key={coupon.id} className="align-top hover:bg-sand/20">
              <td className="px-4 py-3">
                <p className="flex items-center gap-1.5 font-mono text-xs font-semibold"><TicketPercent className="size-3.5 text-gold-dark" /> {coupon.code}</p>
                {coupon.description && <p className="text-[0.6rem] text-muted">{coupon.description}</p>}
              </td>
              <td className="px-4 py-3 text-xs">
                <p className="font-semibold">{coupon.discount_type === "percentage" ? `${Number(coupon.value)}%` : formatRupiah(coupon.value)}</p>
                {coupon.max_discount != null && <p className="text-[0.6rem] text-muted">Maks {formatRupiah(coupon.max_discount)}</p>}
              </td>
              <td className="px-4 py-3 text-xs">{formatRupiah(coupon.min_purchase)}</td>
              <td className="px-4 py-3 text-xs">
                {coupon.used_count}{coupon.usage_limit ? ` / ${coupon.usage_limit}` : ""}
                <p className="text-[0.6rem] text-muted">Maks {coupon.per_customer_limit}/pelanggan</p>
              </td>
              <td className="px-4 py-3 text-[0.62rem] text-muted">
                <p>Mulai {coupon.starts_at ? formatDate(coupon.starts_at) : "—"}</p>
                <p>Selesai {coupon.expires_at ? formatDate(coupon.expires_at) : "—"}</p>
              </td>
              <td className="px-4 py-3"><Badge variant={coupon.is_active ? "success" : "default"}>{coupon.is_active ? "Aktif" : "Nonaktif"}</Badge></td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1.5">
                  <AdminActionButton action={toggleCouponAction.bind(null, coupon.id)} label={coupon.is_active ? "Nonaktifkan" : "Aktifkan"} variant="soft" size="sm" className="h-8 px-2.5 text-[0.6rem]" />
                  <AdminActionButton
                    action={deleteCouponAction.bind(null, coupon.id)}
                    label="Hapus"
                    variant="danger"
                    size="sm"
                    className="h-8 px-2.5 text-[0.6rem]"
                    confirmMessage={`Hapus kupon "${coupon.code}"? Kupon yang pernah dipakai akan dinonaktifkan, bukan dihapus.`}
                  />
                </div>
                <details className="mt-2">
                  <summary className="cursor-pointer text-right text-[0.58rem] uppercase tracking-[0.1em] text-gold-dark [&::-webkit-details-marker]:hidden">Edit kupon</summary>
                  <div className="mt-2 border border-ink/10 bg-cream p-4">
                    <CouponForm
                      coupon={{
                        id: coupon.id,
                        code: coupon.code,
                        description: coupon.description,
                        discount_type: coupon.discount_type,
                        value: Number(coupon.value),
                        min_purchase: Number(coupon.min_purchase),
                        max_discount: coupon.max_discount != null ? Number(coupon.max_discount) : null,
                        usage_limit: coupon.usage_limit,
                        per_customer_limit: coupon.per_customer_limit,
                        starts_at: coupon.starts_at,
                        expires_at: coupon.expires_at,
                        is_active: coupon.is_active,
                      }}
                    />
                  </div>
                </details>
              </td>
            </tr>
          ))}
          {!coupons.length && <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-muted">Belum ada kupon.</td></tr>}
        </tbody>
      </TableShell>
    </div>
  );
}
