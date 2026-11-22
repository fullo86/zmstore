import type { Metadata } from "next";
import Link from "next/link";
import { Download, Banknote, ReceiptText, ShoppingBag, TrendingUp } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getDashboardData, getSalesReport, type DateRangeKey } from "@/services/report.service";
import { PageHeader, StatCard, TableShell, AdminEmpty } from "@/components/admin/admin-ui";
import { RevenueChart, CategoryChart } from "@/components/admin/charts";
import { buttonVariants } from "@/components/ui/button";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/store/order-badges";
import { cn, formatDateTime, formatNumber, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Laporan" };
export const dynamic = "force-dynamic";

const RANGES: { key: DateRangeKey; label: string }[] = [
  { key: "today", label: "Hari ini" },
  { key: "7d", label: "7 hari" },
  { key: "30d", label: "30 hari" },
  { key: "month", label: "Bulan ini" },
  { key: "year", label: "Tahun ini" },
  { key: "all", label: "Semua" },
];

export default async function AdminReportsPage({ searchParams }: { searchParams: Promise<{ range?: string; from?: string; to?: string }> }) {
  await requireAdmin("reports.view");
  const { range, from, to } = await searchParams;
  const activeRange = (RANGES.find((item) => item.key === range)?.key ?? "30d") as DateRangeKey;

  const [report, dashboard] = await Promise.all([
    getSalesReport(activeRange, from, to),
    getDashboardData(activeRange, from, to),
  ]);

  const exportBase = `/api/admin/reports/export?range=${activeRange}${from ? `&from=${from}` : ""}${to ? `&to=${to}` : ""}`;

  return (
    <div>
      <PageHeader
        title="Laporan Penjualan"
        description={`Periode ${formatDateTime(report.period.from)} – ${formatDateTime(report.period.to)}.`}
        actions={
          <div className="flex flex-wrap gap-2">
            <a href={`${exportBase}&type=sales`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}><Download className="size-3.5" /> CSV Pesanan</a>
            <a href={`${exportBase}&type=products`} className={cn(buttonVariants({ size: "sm" }))}><Download className="size-3.5" /> CSV Produk</a>
          </div>
        }
      />

      <div className="mb-5 flex flex-wrap gap-1.5">
        {RANGES.map((item) => (
          <Link
            key={item.key}
            href={`/admin/reports?range=${item.key}`}
            className={cn("border px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.1em]", activeRange === item.key ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink")}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pendapatan" value={formatRupiah(report.summary.revenue)} hint={`${report.summary.paidOrders} pesanan lunas`} icon={Banknote} tone="gold" />
        <StatCard label="Total Pesanan" value={formatNumber(report.summary.totalOrders)} hint="Semua status" icon={ReceiptText} />
        <StatCard label="Rata-rata / Pesanan" value={formatRupiah(report.summary.averageOrderValue)} icon={TrendingUp} />
        <StatCard label="Item Terjual" value={formatNumber(report.summary.itemsSold)} icon={ShoppingBag} tone="success" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className="border border-ink/10 bg-white">
          <div className="border-b border-ink/10 px-5 py-4"><h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Tren Pendapatan</h2></div>
          <div className="p-4"><RevenueChart data={dashboard.revenueSeries} /></div>
        </section>
        <section className="border border-ink/10 bg-white">
          <div className="border-b border-ink/10 px-5 py-4"><h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Penjualan per Kategori</h2></div>
          <div className="p-4"><CategoryChart data={dashboard.categorySales} /></div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em]">Produk Terlaris</h2>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr><th className="px-4 py-3 font-semibold">Produk</th><th className="px-4 py-3 font-semibold">SKU</th><th className="px-4 py-3 text-right font-semibold">Terjual</th><th className="px-4 py-3 text-right font-semibold">Pendapatan</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {report.productStats.slice(0, 10).map((row) => (
                <tr key={`${row.product_name}-${row.sku}`} className="hover:bg-sand/20">
                  <td className="px-4 py-2.5 text-xs">{row.product_name}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.6rem] text-muted">{row.sku}</td>
                  <td className="px-4 py-2.5 text-right text-xs">{formatNumber(row.qty)}</td>
                  <td className="px-4 py-2.5 text-right text-xs font-semibold">{formatRupiah(row.revenue)}</td>
                </tr>
              ))}
              {!report.productStats.length && <tr><td colSpan={4} className="px-4 py-8 text-center text-sm text-muted">Belum ada penjualan.</td></tr>}
            </tbody>
          </TableShell>
        </section>

        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em]">Transaksi Pembayaran Terbaru</h2>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr><th className="px-4 py-3 font-semibold">Pesanan</th><th className="px-4 py-3 font-semibold">Metode</th><th className="px-4 py-3 text-right font-semibold">Nominal</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {report.payments.slice(0, 10).map((payment) => (
                <tr key={payment.id} className="hover:bg-sand/20">
                  <td className="px-4 py-2.5">
                    <p className="font-mono text-[0.65rem]">{payment.order?.order_number ?? "-"}</p>
                    <div className="mt-0.5"><PaymentStatusBadge status={payment.status} /></div>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted">{payment.method_label ?? payment.payment_type ?? "-"}</td>
                  <td className="px-4 py-2.5 text-right text-xs font-semibold">{formatRupiah(payment.gross_amount)}</td>
                </tr>
              ))}
              {!report.payments.length && <tr><td colSpan={3} className="px-4 py-8 text-center text-sm text-muted">Belum ada transaksi.</td></tr>}
            </tbody>
          </TableShell>
        </section>
      </div>

      <section className="mt-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em]">Daftar Pesanan ({report.orders.length})</h2>
        {report.orders.length ? (
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Nomor</th>
                <th className="px-4 py-3 font-semibold">Tanggal</th>
                <th className="px-4 py-3 font-semibold">Pelanggan</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Pembayaran</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {report.orders.map((order) => (
                <tr key={order.id} className="hover:bg-sand/20">
                  <td className="px-4 py-2.5"><Link href={`/admin/orders/${order.id}`} className="font-mono text-[0.65rem] hover:text-gold-dark">{order.order_number}</Link></td>
                  <td className="px-4 py-2.5 text-[0.62rem] text-muted">{formatDateTime(order.created_at)}</td>
                  <td className="px-4 py-2.5 text-xs">{order.customer_name}</td>
                  <td className="px-4 py-2.5"><OrderStatusBadge status={order.status} /></td>
                  <td className="px-4 py-2.5"><PaymentStatusBadge status={order.payment_status} /></td>
                  <td className="px-4 py-2.5 text-right text-xs font-semibold">{formatRupiah(order.grand_total)}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        ) : (
          <AdminEmpty title="Belum ada pesanan" description="Pilih periode lain atau tunggu transaksi baru." />
        )}
      </section>
    </div>
  );
}
