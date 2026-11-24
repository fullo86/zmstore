import Link from "next/link";
import { ArrowRight, MapPin, Package, Truck, Clock3 } from "lucide-react";
import type { Order } from "@/models";
import { OrderStatusBadge, PaymentStatusBadge } from "@/components/store/order-badges";
import { CancelOrderButton } from "@/components/store/cancel-order-button";
import { buttonVariants } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { cn, courierName, formatDateTime, formatRupiah, toNumber } from "@/lib/utils";

export function OrderDetail({ order, canCancel }: { order: Order; canCancel: boolean }) {
  const address = order.shipping_address;
  const histories = [...(order.statusHistory ?? [])].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-5">
        <div className="border border-ink/10 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="label-overline text-gold-dark">Pesanan</p>
              <h2 className="mt-1 font-mono text-xl">{order.order_number}</h2>
              <p className="mt-1 text-xs text-muted">Dibuat {formatDateTime(order.created_at)}</p>
            </div>
            <div className="flex flex-wrap gap-2"><OrderStatusBadge status={order.status} /><PaymentStatusBadge status={order.payment_status} /></div>
          </div>

          {(order.payment_status !== "PAID") && order.status !== "CANCELLED" && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-gold/25 bg-gold/5 px-4 py-3 text-sm">
              <p className="flex items-center gap-2"><Clock3 className="size-4 text-gold-dark" /> Selesaikan pembayaran sebelum batas waktu.</p>
              <Link href={`/payment/${order.order_number}`} className={cn(buttonVariants({ size: "sm" }))}>Bayar Sekarang <ArrowRight className="size-3.5" /></Link>
            </div>
          )}
        </div>

        <div className="border border-ink/10 bg-white">
          <div className="border-b border-ink/10 px-6 py-4"><h3 className="text-xs font-semibold uppercase tracking-[0.14em]">Item Pesanan</h3></div>
          <div className="divide-y divide-ink/5">
            {order.items?.map((item) => (
              <div key={item.id} className="flex gap-4 px-6 py-4">
                <div className="relative size-16 shrink-0 overflow-hidden bg-sand">
                  {item.image && <SafeImage src={item.image} alt={item.product_name} fill sizes="64px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">{item.product_name}</p>
                  {item.variant_label && <p className="text-xs text-muted">{item.variant_label}</p>}
                  <p className="mt-1 text-xs text-muted">{item.quantity} × {formatRupiah(item.unit_price)}</p>
                </div>
                <p className="text-sm font-semibold">{formatRupiah(item.total_price)}</p>
              </div>
            ))}
          </div>
          <dl className="space-y-2.5 border-t border-ink/10 px-6 py-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatRupiah(order.subtotal)}</dd></div>
            {toNumber(order.discount) > 0 && <div className="flex justify-between text-success"><dt>Diskon {order.coupon_code ? `(${order.coupon_code})` : ""}</dt><dd>−{formatRupiah(order.discount)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Pengiriman</dt><dd>{order.shipping_method === "pickup" ? "Ambil di toko" : `${courierName(order.shipping_courier)} ${order.shipping_service ?? ""}`} · {formatRupiah(order.shipping_cost)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">PPN</dt><dd>{formatRupiah(order.tax)}</dd></div>
            <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatRupiah(order.grand_total)}</dd></div>
          </dl>
        </div>

        <div className="border border-ink/10 bg-white">
          <div className="border-b border-ink/10 px-6 py-4"><h3 className="text-xs font-semibold uppercase tracking-[0.14em]">Riwayat Status</h3></div>
          <ol className="space-y-0 px-6 py-5">
            {histories.map((history, index) => (
              <li key={history.id} className="relative flex gap-4 pb-6 last:pb-0">
                {index < histories.length - 1 && <span className="absolute left-[5px] top-3 h-full w-px bg-ink/10" />}
                <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", index === histories.length - 1 ? "bg-gold" : "bg-ink/25")} />
                <div>
                  <p className="text-sm font-medium">{history.status}</p>
                  {history.note && <p className="mt-0.5 text-xs text-muted">{history.note}</p>}
                  <p className="mt-0.5 text-[0.62rem] text-muted">{formatDateTime(history.created_at)}</p>
                </div>
              </li>
            ))}
            {!histories.length && <li className="text-sm text-muted">Belum ada riwayat status.</li>}
          </ol>
        </div>
      </div>

      <aside className="space-y-5">
        <div className="border border-ink/10 bg-white p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><MapPin className="size-4 text-gold-dark" /> Alamat Pengiriman</h3>
          <div className="mt-3 space-y-1 text-sm">
            <p className="font-medium">{address.recipient_name}</p>
            <p className="text-muted">{address.phone}</p>
            <p className="text-muted">{address.address}</p>
            <p className="text-muted">{ [address.district_name, address.city_name, address.province_name, address.postal_code].filter(Boolean).join(", ") }</p>
          </div>
        </div>

        <div className="border border-ink/10 bg-white p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><Truck className="size-4 text-gold-dark" /> Pengiriman</h3>
          {order.shipping_method === "pickup" ? (
            <p className="mt-3 text-sm text-muted">Ambil di toko ZMSTORE. Tunjukkan nomor pesanan saat pengambilan.</p>
          ) : (
            <div className="mt-3 space-y-1 text-sm">
              <p>{courierName(order.shipping_courier)} — {order.shipping_service}</p>
              <p className="text-muted">Estimasi {order.shipping_etd ?? "-"}</p>
              {order.shipment?.tracking_number && <p className="text-muted">Resi: <span className="font-mono text-ink">{order.shipment.tracking_number}</span></p>}
            </div>
          )}
        </div>

        <div className="border border-ink/10 bg-white p-5">
          <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]"><Package className="size-4 text-gold-dark" /> Bantuan</h3>
          <p className="mt-3 text-xs leading-relaxed text-muted">Butuh bantuan? Hubungi layanan pelanggan dengan menyebutkan nomor pesananmu.</p>
          {canCancel && <div className="mt-4"><CancelOrderButton orderNumber={order.order_number} /></div>}
        </div>
      </aside>
    </div>
  );
}
