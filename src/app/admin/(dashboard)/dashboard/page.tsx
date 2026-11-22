import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, Banknote, ClipboardList, Clock3, Package, TriangleAlert,
  Users, TrendingUp, ShoppingBag, Star,
} from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getDashboardData, type DateRangeKey } from "@/services/report.service";
import { getLowStockProducts } from "@/services/inventory.service";
import { PageHeader, StatCard, AdminEmpty, TableShell } from "@/components/admin/admin-ui";
import { RevenueChart, OrdersChart, CategoryChart } from "@/components/admin/charts";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/store/order-badges";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatDateTime, formatNumber, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Dashboard Admin" };
export const dynamic = "force-dynamic";

const RANGES: { key: DateRangeKey; label: string }[] = [
  { key: "today", label: "Hari ini" },
  { key: "7d", label: "7 hari" },
  { key: "30d", label: "30 hari" },
  { key: "month", label: "Bulan ini" },
  { key: "year", label: "Tahun ini" },
];

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  await requireAdmin("dashboard.view");
  const { range } = await searchParams;
  const activeRange = (RANGES.find((r) => r.key === range)?.key ?? "30d") as DateRangeKey;

  const [data, lowStock] = await Promise.all([
    getDashboardData(activeRange),
    getLowStockProducts(8),
  ]);

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description={`Ringkasan performa toko periode ${formatDateTime(data.period.from)} – ${formatDateTime(data.period.to)}.`}
        actions={
          <Link href="/admin/reports" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
            Laporan Lengkap <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap gap-1.5">
        {RANGES.map((item) => (
          <Link
            key={item.key}
            href={`/admin/dashboard?range=${item.key}`}
            className={cn(
              "border px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.1em]",
              activeRange === item.key ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink",
            )}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Pendapatan" value={formatRupiah(data.stats.revenue)} hint="Pesanan lunas periode ini" icon={Banknote} tone="gold" />
        <StatCard label="Total Pesanan" value={formatNumber(data.stats.totalOrders)} hint={`${data.stats.pendingOrders} menunggu pembayaran`} icon={ClipboardList} />
        <StatCard label="Pesanan Selesai" value={formatNumber(data.stats.completedOrders)} hint={`${data.stats.cancelledOrders} dibatalkan`} icon={Package} tone="success" />
        <StatCard label="Pelanggan" value={formatNumber(data.stats.totalCustomers)} hint={`${data.stats.totalProducts} produk aktif`} icon={Users} />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Menunggu Bayar" value={formatNumber(data.stats.pendingOrders)} icon={Clock3} tone="warning" />
        <StatCard label="Stok Menipis" value={formatNumber(data.stats.lowStock)} hint="Produk dengan stok ≤ 10" icon={TriangleAlert} tone="danger" />
        <StatCard label="Produk Aktif" value={formatNumber(data.stats.totalProducts)} icon={ShoppingBag} />
        <StatCard label="Rata-rata / Pesanan" value={formatRupiah(data.stats.totalOrders ? data.stats.revenue / Math.max(1, data.stats.totalOrders) : 0)} icon={TrendingUp} tone="gold" />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className="border border-ink/10 bg-white">
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Tren Pendapatan</h2>
            <span className="text-[0.62rem] text-muted">Pesanan lunas</span>
          </div>
          <div className="p-4">
            <RevenueChart data={data.revenueSeries} />
          </div>
        </section>

        <section className="border border-ink/10 bg-white">
          <div className="border-b border-ink/10 px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Penjualan per Kategori</h2>
          </div>
          <div className="p-4">
            <CategoryChart data={data.categorySales} />
            <ul className="mt-2 space-y-2">
              {data.categorySales.map((item) => (
                <li key={item.name} className="flex items-center justify-between text-xs">
                  <span className="text-muted">{item.name}</span>
                  <span className="font-medium">{formatRupiah(item.revenue)}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section className="border border-ink/10 bg-white">
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Volume Pesanan</h2>
            <span className="text-[0.62rem] text-muted">Semua status</span>
          </div>
          <div className="p-4">
            <OrdersChart data={data.revenueSeries} />
          </div>
        </section>

        <section className="border border-ink/10 bg-white">
          <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Produk Terlaris</h2>
            <Star className="size-4 text-gold" />
          </div>
          <ul className="divide-y divide-ink/5">
            {data.bestSellers.map((item, index) => (
              <li key={item.name} className="flex items-center gap-3 px-5 py-3">
                <span className="flex size-6 shrink-0 items-center justify-center bg-sand text-[0.62rem] font-semibold">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium">{item.name}</p>
                  <p className="text-[0.62rem] text-muted">{formatNumber(item.qty)} terjual</p>
                </div>
                <span className="text-xs font-semibold">{formatRupiah(item.revenue)}</span>
              </li>
            ))}
            {!data.bestSellers.length && <li className="px-5 py-8 text-center text-sm text-muted">Belum ada penjualan.</li>}
          </ul>
        </section>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Pesanan Terbaru</h2>
            <Link href="/admin/orders" className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-gold-dark hover:text-ink">Lihat semua</Link>
          </div>
          {data.recentOrders.length ? (
            <TableShell>
              <thead className="border-b border-ink/10 bg-sand/40 text-[0.62rem] uppercase tracking-[0.1em] text-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Nomor</th>
                  <th className="px-4 py-3 font-semibold">Pelanggan</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5">
                {data.recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-sand/20">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${order.id}`} className="font-mono text-xs hover:text-gold-dark">{order.order_number}</Link>
                      <p className="text-[0.6rem] text-muted">{formatDateTime(order.created_at)}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{order.customer_name}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1"><OrderStatusBadge status={order.status} /><PaymentStatusBadge status={order.payment_status} /></div>
                    </td>
                    <td className="px-4 py-3 text-right text-xs font-semibold">{formatRupiah(order.grand_total)}</td>
                  </tr>
                ))}
              </tbody>
            </TableShell>
          ) : (
            <AdminEmpty title="Belum ada pesanan" description="Pesanan baru akan muncul di sini." />
          )}
        </section>

        <section className="space-y-4">
          <div className="border border-ink/10 bg-white">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Stok Menipis</h2>
              <Link href="/admin/inventory" className="text-[0.6rem] uppercase tracking-[0.1em] text-gold-dark hover:text-ink">Kelola</Link>
            </div>
            <ul className="divide-y divide-ink/5">
              {lowStock.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-3 px-5 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-medium">{product.name}</p>
                    <p className="font-mono text-[0.6rem] text-muted">{product.sku}</p>
                  </div>
                  <span className={cn("shrink-0 text-xs font-semibold", product.stock <= 0 ? "text-danger" : "text-amber-700")}>{product.stock} pcs</span>
                </li>
              ))}
              {!lowStock.length && <li className="px-5 py-8 text-center text-sm text-muted">Semua stok aman.</li>}
            </ul>
          </div>

          <div className="border border-ink/10 bg-white">
            <div className="border-b border-ink/10 px-5 py-4">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Pelanggan Teratas</h2>
            </div>
            <ul className="divide-y divide-ink/5">
              {data.topCustomers.map((customer) => (
                <li key={customer.user_id} className="px-5 py-3">
                  <p className="truncate text-xs font-medium">{customer.name}</p>
                  <div className="mt-0.5 flex items-center justify-between gap-2 text-[0.62rem] text-muted">
                    <span className="truncate">{customer.email}</span>
                    <span className="shrink-0 font-semibold text-ink">{formatRupiah(customer.spending)}</span>
                  </div>
                </li>
              ))}
              {!data.topCustomers.length && <li className="px-5 py-8 text-center text-sm text-muted">Belum ada data pelanggan.</li>}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
