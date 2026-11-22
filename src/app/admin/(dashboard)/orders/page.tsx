import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listOrdersAdmin } from "@/services/order.service";
import { PageHeader, AdminEmpty, AdminPagination, TableShell } from "@/components/admin/admin-ui";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/store/order-badges";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn, formatDateTime, formatNumber, formatRupiah, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/utils";

export const metadata: Metadata = { title: "Pesanan" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; payment?: string; from?: string; to?: string; page?: string }>;
}) {
  await requireAdmin("orders.view");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const result = await listOrdersAdmin({
    search: params.q,
    status: params.status,
    paymentStatus: params.payment,
    from: params.from,
    to: params.to,
    page,
    perPage: 20,
  });

  return (
    <div>
      <PageHeader title="Pesanan" description={`${formatNumber(result.count)} pesanan ditemukan.`} />

      <form method="get" className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input name="q" defaultValue={params.q} placeholder="Nomor / nama / email…" className="pl-9" />
        </div>
        <Select name="status" defaultValue={params.status ?? ""}>
          <option value="">Semua status</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <Select name="payment" defaultValue={params.payment ?? ""}>
          <option value="">Semua pembayaran</option>
          {Object.entries(PAYMENT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <Input name="from" type="date" defaultValue={params.from} aria-label="Dari tanggal" />
        <Input name="to" type="date" defaultValue={params.to} aria-label="Sampai tanggal" />
        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <button type="submit" className={cn(buttonVariants({ variant: "soft", size: "sm" }))}>Terapkan Filter</button>
          <Link href="/admin/orders" className="self-center text-xs text-muted underline">Reset</Link>
        </div>
      </form>

      {result.rows.length ? (
        <>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Pesanan</th>
                <th className="px-4 py-3 font-semibold">Pelanggan</th>
                <th className="px-4 py-3 font-semibold">Item</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Pembayaran</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {result.rows.map((order) => (
                <tr key={order.id} className="hover:bg-sand/20">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${order.id}`} className="font-mono text-xs font-medium hover:text-gold-dark">{order.order_number}</Link>
                    <p className="text-[0.6rem] text-muted">{formatDateTime(order.created_at)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs">{order.customer_name}</p>
                    <p className="text-[0.6rem] text-muted">{order.customer_email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{order.items?.length ?? 0} item</td>
                  <td className="px-4 py-3"><OrderStatusBadge status={order.status} /></td>
                  <td className="px-4 py-3"><PaymentStatusBadge status={order.payment_status} /></td>
                  <td className="px-4 py-3 text-right text-xs font-semibold">{formatRupiah(order.grand_total)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/admin/orders/${order.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 px-2.5 text-[0.6rem]")}>Detail</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <AdminPagination page={page} totalPages={result.totalPages} basePath="/admin/orders" params={{ q: params.q, status: params.status, payment: params.payment, from: params.from, to: params.to }} />
        </>
      ) : (
        <AdminEmpty title="Tidak ada pesanan" description="Coba ubah filter atau tunggu pesanan baru masuk." />
      )}
    </div>
  );
}
