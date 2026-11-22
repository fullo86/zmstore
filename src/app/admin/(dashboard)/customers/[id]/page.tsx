import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Mail, Phone, MapPin, Package, Wallet } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getCustomerDetail } from "@/services/customer.service";
import { toggleCustomerStatusAction } from "@/actions/admin/system";
import { PageHeader, StatCard, TableShell } from "@/components/admin/admin-ui";
import { AdminActionButton } from "@/components/admin/action-button";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/store/order-badges";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail Pelanggan" };
export const dynamic = "force-dynamic";

export default async function AdminCustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("customers.view");
  const { id } = await params;
  const detail = await getCustomerDetail(Number(id));
  if (!detail) notFound();

  const { user, orders, stats } = detail;

  return (
    <div>
      <Link href="/admin/customers" className="mb-4 inline-flex items-center gap-1 text-[0.65rem] uppercase tracking-[0.12em] text-muted hover:text-ink">
        <ChevronLeft className="size-3.5" /> Kembali ke pelanggan
      </Link>
      <PageHeader
        title={user.name}
        description={`Bergabung ${formatDate(user.created_at)} · ${user.email}`}
        actions={
          <AdminActionButton
            action={toggleCustomerStatusAction.bind(null, user.id)}
            label={user.status === "banned" ? "Aktifkan Kembali" : "Blokir Pelanggan"}
            variant={user.status === "banned" ? "soft" : "danger"}
            confirmMessage={user.status === "banned" ? "Aktifkan kembali pelanggan ini?" : "Blokir pelanggan ini?"}
          />
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Pesanan" value={String(stats.totalOrders)} icon={Package} />
        <StatCard label="Pesanan Lunas" value={String(stats.paidOrders)} icon={Package} tone="success" />
        <StatCard label="Total Belanja" value={formatRupiah(stats.spending)} icon={Wallet} tone="gold" />
        <StatCard label="Status Akun" value={user.status === "active" ? "Aktif" : user.status === "banned" ? "Diblokir" : "Nonaktif"} icon={Mail} tone={user.status === "active" ? "success" : "danger"} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_20rem]">
        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em]">Riwayat Pesanan</h2>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Pesanan</th>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-sand/20">
                  <td className="px-4 py-3"><Link href={`/admin/orders/${order.id}`} className="font-mono text-xs hover:text-gold-dark">{order.order_number}</Link></td>
                  <td className="px-4 py-3 text-[0.62rem] text-muted">{formatDateTime(order.created_at)}</td>
                  <td className="px-4 py-3"><div className="flex flex-wrap gap-1"><OrderStatusBadge status={order.status} /><PaymentStatusBadge status={order.payment_status} /></div></td>
                  <td className="px-4 py-3 text-right text-xs font-semibold">{formatRupiah(order.grand_total)}</td>
                </tr>
              ))}
              {!orders.length && <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-muted">Belum ada pesanan.</td></tr>}
            </tbody>
          </TableShell>
        </section>

        <aside className="space-y-4">
          <section className="border border-ink/10 bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Kontak</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li className="flex items-center gap-2"><Mail className="size-3.5 text-gold-dark" /> {user.email}</li>
              <li className="flex items-center gap-2"><Phone className="size-3.5 text-gold-dark" /> {user.phone ?? "-"}</li>
            </ul>
            <div className="mt-3 border-t border-ink/10 pt-3">
              <Badge variant={user.status === "active" ? "success" : "danger"}>{user.status === "active" ? "Akun Aktif" : user.status}</Badge>
            </div>
          </section>

          <section className="border border-ink/10 bg-white p-5">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><MapPin className="size-4 text-gold-dark" /> Alamat Tersimpan</h2>
            <div className="mt-3 space-y-3">
              {(user.addresses ?? []).map((address) => (
                <div key={address.id} className="border-b border-ink/5 pb-3 text-sm last:border-0 last:pb-0">
                  <p className="text-xs font-semibold">{address.label} {address.is_default && <span className="text-[0.55rem] uppercase tracking-widest text-gold-dark">· Utama</span>}</p>
                  <p className="text-xs">{address.recipient_name} · {address.phone}</p>
                  <p className="text-[0.68rem] text-muted">{address.address}</p>
                  <p className="text-[0.68rem] text-muted">{[address.district_name, address.city_name, address.province_name, address.postal_code].filter(Boolean).join(", ")}</p>
                </div>
              ))}
              {!user.addresses?.length && <p className="text-xs text-muted">Belum ada alamat tersimpan.</p>}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
