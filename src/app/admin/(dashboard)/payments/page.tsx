import type { Metadata } from "next";
import Link from "next/link";
import { Search, CreditCard, ShieldAlert } from "lucide-react";
import { Op } from "sequelize";
import { Payment, Order } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { hasMidtransConfig } from "@/lib/midtrans";
import { verifyPaymentAction } from "@/actions/admin/orders";
import { PageHeader, AdminEmpty, AdminPagination, TableShell, StatCard } from "@/components/admin/admin-ui";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn, formatDateTime, formatRupiah, PAYMENT_STATUS_LABELS } from "@/lib/utils";

export const metadata: Metadata = { title: "Pembayaran" };
export const dynamic = "force-dynamic";

const PER_PAGE = 20;

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdmin("payments.view");
  const { q, status, page: pageRaw } = await searchParams;
  const page = Math.max(1, Number(pageRaw) || 1);

  const where: Record<string, unknown> = {};
  if (status && ["PENDING", "PAID", "FAILED", "EXPIRED", "CANCELLED", "REFUNDED"].includes(status)) where.status = status;

  const orderWhere = q ? { [Op.or]: [{ order_number: { [Op.like]: `%${q}%` } }, { customer_name: { [Op.like]: `%${q}%` } }] } : undefined;

  const { rows, count } = await Payment.findAndCountAll({
    where,
    include: [{ model: Order, as: "order", attributes: ["id", "order_number", "customer_name", "status"], where: orderWhere }],
    order: [["created_at", "DESC"]],
    limit: PER_PAGE,
    offset: (page - 1) * PER_PAGE,
    distinct: true,
  });

  const totals = await Payment.findAll({
    attributes: ["status", [Payment.sequelize!.fn("SUM", Payment.sequelize!.col("gross_amount")), "amount"], [Payment.sequelize!.fn("COUNT", Payment.sequelize!.col("id")), "count"]],
    group: ["status"],
    raw: true,
  });
  const totalMap = new Map(totals.map((row) => [row.status, { amount: Number((row as unknown as { amount: number }).amount ?? 0), count: Number((row as unknown as { count: number }).count ?? 0) }]));

  const midtransReady = hasMidtransConfig();

  return (
    <div>
      <PageHeader title="Pembayaran" description="Monitor transaksi Midtrans. Webhook tetap menjadi sumber kebenaran status pembayaran." />

      {!midtransReady && (
        <div className="mb-4 flex items-start gap-2 border border-amber-600/25 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" />
          <span>Midtrans belum dikonfigurasi. Sinkronisasi dan refund dinonaktifkan sampai <code>MIDTRANS_SERVER_KEY</code> diisi. Status yang tampil adalah data terakhir yang tercatat di database.</span>
        </div>
      )}

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Berhasil" value={formatRupiah(totalMap.get("PAID")?.amount ?? 0)} hint={`${totalMap.get("PAID")?.count ?? 0} transaksi`} icon={CreditCard} tone="success" />
        <StatCard label="Menunggu" value={formatRupiah(totalMap.get("PENDING")?.amount ?? 0)} hint={`${totalMap.get("PENDING")?.count ?? 0} transaksi`} icon={CreditCard} tone="warning" />
        <StatCard label="Gagal / Kedaluwarsa" value={formatRupiah((totalMap.get("FAILED")?.amount ?? 0) + (totalMap.get("EXPIRED")?.amount ?? 0))} hint="Tidak masuk pendapatan" icon={CreditCard} tone="danger" />
        <StatCard label="Refund" value={formatRupiah(totalMap.get("REFUNDED")?.amount ?? 0)} hint={`${totalMap.get("REFUNDED")?.count ?? 0} transaksi`} icon={CreditCard} />
      </div>

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input name="q" defaultValue={q} placeholder="Cari nomor pesanan / pelanggan…" className="pl-9" />
        </div>
        <Select name="status" defaultValue={status ?? ""} className="w-auto min-w-40">
          <option value="">Semua status</option>
          {Object.entries(PAYMENT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </Select>
        <button type="submit" className={cn(buttonVariants({ variant: "soft", size: "sm" }))}>Filter</button>
        {(q || status) && <Link href="/admin/payments" className="text-xs text-muted underline">Reset</Link>}
      </form>

      {rows.length ? (
        <>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Pesanan</th>
                <th className="px-4 py-3 font-semibold">Metode</th>
                <th className="px-4 py-3 font-semibold">Nominal</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Waktu</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((payment) => (
                <tr key={payment.id} className="hover:bg-sand/20">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${payment.order_id}`} className="font-mono text-xs font-medium hover:text-gold-dark">{payment.order?.order_number ?? `#${payment.order_id}`}</Link>
                    <p className="text-[0.6rem] text-muted">{payment.order?.customer_name}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs">{payment.method_label ?? payment.payment_type ?? "-"}</p>
                    <p className="font-mono text-[0.58rem] text-muted">{payment.va_number ?? payment.payment_code ?? payment.bank ?? "-"}</p>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">{formatRupiah(payment.gross_amount)}</td>
                  <td className="px-4 py-3">
                    <Badge variant={payment.status === "PAID" ? "success" : payment.status === "PENDING" ? "warning" : "danger"}>{PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-[0.62rem] text-muted">{formatDateTime(payment.created_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      {payment.status === "PENDING" && (
                        <AdminActionButton action={verifyPaymentAction.bind(null, payment.order_id)} label="Sinkronkan" variant="soft" size="sm" className="h-7 px-2 text-[0.58rem]" />
                      )}
                      <Link href={`/admin/orders/${payment.order_id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-7 px-2 text-[0.58rem]")}>Detail</Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <AdminPagination page={page} totalPages={Math.ceil(count / PER_PAGE)} basePath="/admin/payments" params={{ q, status }} />
        </>
      ) : (
        <AdminEmpty title="Tidak ada transaksi" description="Transaksi pembayaran akan muncul setelah pelanggan membuat pesanan." />
      )}
    </div>
  );
}
