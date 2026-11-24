import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MapPin, Truck, CreditCard, History, User, Wallet } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getOrderById } from "@/services/order.service";
import { cancelOrderAdminAction, verifyPaymentAction } from "@/actions/admin/orders";
import { PageHeader } from "@/components/admin/admin-ui";
import { SafeImage } from "@/components/ui/safe-image";
import { OrderStatusForm, ShipmentForm, RefundForm } from "@/components/admin/order-forms";
import { AdminActionButton } from "@/components/admin/action-button";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/store/order-badges";
import { Badge } from "@/components/ui/badge";
import { toNumber, courierName, formatDateTime, formatRupiah, ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/utils";

export const metadata: Metadata = { title: "Detail Pesanan" };
export const dynamic = "force-dynamic";

const TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("orders.view");
  const { id } = await params;
  const order = await getOrderById(Number(id));
  if (!order) notFound();

  const address = order.shipping_address;
  const payments = order.payments ?? [];
  const paidPayment = payments.find((payment) => payment.status === "PAID");
  const histories = [...(order.statusHistory ?? [])].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  const transitions = TRANSITIONS[order.status] ?? [];

  return (
    <div>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1 text-[0.65rem] uppercase tracking-[0.12em] text-muted hover:text-ink">
        <ChevronLeft className="size-3.5" /> Kembali ke pesanan
      </Link>
      <PageHeader
        title={`Pesanan ${order.order_number}`}
        description={`Dibuat ${formatDateTime(order.created_at)} oleh ${order.customer_name}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.payment_status} />
          </div>
        }
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_23rem]">
        <div className="space-y-4">
          <section className="border border-ink/10 bg-white">
            <div className="border-b border-ink/10 px-5 py-4"><h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Item Pesanan</h2></div>
            <div className="divide-y divide-ink/5">
              {(order.items ?? []).map((item) => (
                <div key={item.id} className="flex gap-3 px-5 py-3">
                  <div className="relative size-14 shrink-0 overflow-hidden bg-sand">
                    {item.image ? <SafeImage src={item.image} alt={item.product_name} fill sizes="56px" className="object-cover" /> : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{item.product_name}</p>
                    <p className="text-[0.62rem] text-muted">{item.variant_label ?? "Tanpa varian"} · {item.product_sku}</p>
                    <p className="text-[0.62rem] text-muted">{item.quantity} × {formatRupiah(item.unit_price)}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatRupiah(item.total_price)}</p>
                </div>
              ))}
            </div>
            <dl className="space-y-2 border-t border-ink/10 px-5 py-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatRupiah(order.subtotal)}</dd></div>
              {toNumber(order.discount) > 0 && <div className="flex justify-between text-success"><dt>Diskon {order.coupon_code ? `(${order.coupon_code})` : ""}</dt><dd>−{formatRupiah(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Pengiriman</dt><dd>{formatRupiah(order.shipping_cost)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">PPN</dt><dd>{formatRupiah(order.tax)}</dd></div>
              <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-semibold"><dt>Total</dt><dd>{formatRupiah(order.grand_total)}</dd></div>
            </dl>
          </section>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="border border-ink/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><MapPin className="size-4 text-gold-dark" /> Alamat Pengiriman</h2>
              <div className="mt-3 space-y-1 text-sm">
                <p className="font-medium">{address.recipient_name}</p>
                <p className="text-muted">{address.phone}</p>
                <p className="text-muted">{address.address}</p>
                <p className="text-muted">{[address.district_name, address.city_name, address.province_name, address.postal_code].filter(Boolean).join(", ")}</p>
              </div>
              <div className="mt-3 border-t border-ink/10 pt-3 text-xs text-muted">
                <p>{order.shipping_method === "pickup" ? "Ambil di toko" : `${courierName(order.shipping_courier)} — ${order.shipping_service ?? "-"}`}</p>
                <p>ETD: {order.shipping_etd ?? "-"} · Berat {order.weight} g</p>
              </div>
            </section>

            <section className="border border-ink/10 bg-white p-5">
              <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><User className="size-4 text-gold-dark" /> Pelanggan</h2>
              <div className="mt-3 space-y-1 text-sm">
                <p className="font-medium">{order.customer_name}</p>
                <p className="text-muted">{order.customer_email}</p>
                <p className="text-muted">{order.customer_phone}</p>
                {order.user_id && <Link href={`/admin/customers/${order.user_id}`} className="text-xs text-gold-dark underline">Lihat profil pelanggan</Link>}
                {!order.user_id && <Badge variant="outline">Guest checkout</Badge>}
              </div>
              {order.notes && <p className="mt-3 border-t border-ink/10 pt-3 text-xs text-muted">Catatan: {order.notes}</p>}
            </section>
          </div>

          <section className="border border-ink/10 bg-white">
            <div className="border-b border-ink/10 px-5 py-4"><h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><CreditCard className="size-4 text-gold-dark" /> Pembayaran</h2></div>
            <div className="divide-y divide-ink/5">
              {payments.map((payment) => (
                <div key={payment.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <div>
                    <p className="text-xs font-medium">{payment.method_label ?? payment.payment_type ?? "Midtrans"}</p>
                    <p className="text-[0.6rem] text-muted">{formatDateTime(payment.created_at)} · {formatRupiah(payment.gross_amount)}</p>
                    {(payment.va_number || payment.payment_code) && <p className="font-mono text-[0.62rem]">{payment.va_number ?? payment.payment_code}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={payment.status === "PAID" ? "success" : payment.status === "PENDING" ? "warning" : "danger"}>{PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}</Badge>
                    {payment.status === "PENDING" && (
                      <AdminActionButton action={verifyPaymentAction.bind(null, order.id)} label="Sinkronkan" variant="soft" size="sm" className="h-7 px-2 text-[0.58rem]" />
                    )}
                  </div>
                </div>
              ))}
              {!payments.length && <p className="px-5 py-6 text-sm text-muted">Belum ada transaksi pembayaran.</p>}
            </div>
            {paidPayment && (
              <div className="border-t border-ink/10 bg-sand/20 px-5 py-5">
                <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]"><Wallet className="size-3.5" /> Refund</p>
                <RefundForm paymentId={paidPayment.id} maxAmount={toNumber(paidPayment.gross_amount)} />
                <p className="mt-2 text-[0.62rem] text-muted">Refund memerlukan konfigurasi Midtrans dan akan dicatat pada log refund.</p>
              </div>
            )}
          </section>

          <section className="border border-ink/10 bg-white">
            <div className="border-b border-ink/10 px-5 py-4"><h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><History className="size-4 text-gold-dark" /> Riwayat Status</h2></div>
            <ol className="space-y-0 px-5 py-4">
              {histories.map((history, index) => (
                <li key={history.id} className="relative flex gap-3 pb-5 last:pb-0">
                  {index < histories.length - 1 && <span className="absolute left-[5px] top-3 h-full w-px bg-ink/10" />}
                  <span className={`mt-1.5 size-2.5 shrink-0 rounded-full ${index === histories.length - 1 ? "bg-gold" : "bg-ink/25"}`} />
                  <div>
                    <p className="text-xs font-medium">{ORDER_STATUS_LABELS[history.status] ?? history.status}</p>
                    {history.note && <p className="text-[0.65rem] text-muted">{history.note}</p>}
                    <p className="text-[0.58rem] text-muted">{formatDateTime(history.created_at)}</p>
                  </div>
                </li>
              ))}
              {!histories.length && <li className="text-sm text-muted">Belum ada riwayat.</li>}
            </ol>
          </section>
        </div>

        <aside className="space-y-4">
          <section className="border border-ink/10 bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Ubah Status</h2>
            <div className="mt-3"><OrderStatusForm orderId={order.id} options={transitions} /></div>
            {order.status !== "CANCELLED" && order.payment_status !== "PAID" && (
              <div className="mt-4 border-t border-ink/10 pt-4">
                <AdminActionButton
                  action={cancelOrderAdminAction.bind(null, order.id)}
                  label="Batalkan Pesanan"
                  variant="danger"
                  size="sm"
                  className="w-full"
                  confirmMessage="Batalkan pesanan ini? Stok akan dikembalikan."
                />
              </div>
            )}
          </section>

          <section className="border border-ink/10 bg-white p-5">
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><Truck className="size-4 text-gold-dark" /> Pengiriman</h2>
            {order.shipment ? (
              <div className="mt-3"><ShipmentForm shipment={{ id: order.shipment.id, courier: order.shipment.courier, service: order.shipment.service, tracking_number: order.shipment.tracking_number, status: order.shipment.status }} /></div>
            ) : (
              <p className="mt-3 text-sm text-muted">Belum ada data pengiriman.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
