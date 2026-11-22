import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { CheckCircle2, ChevronRight, Clock3 } from "lucide-react";
import { getLatestPayment, getOrderForView } from "@/services/order.service";
import { getEnabledPaymentMethods } from "@/services/payment.service";
import { hasMidtransConfig } from "@/lib/midtrans";
import { PaymentPanel } from "@/components/store/payment-panel";
import { RetryPaymentForm } from "@/components/store/retry-payment-form";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, formatRupiah, toNumber, ORDER_STATUS_LABELS } from "@/lib/utils";

export const metadata: Metadata = { title: "Pembayaran" };
export const dynamic = "force-dynamic";

export default async function PaymentPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ payment_error?: string }>;
}) {
  const [{ orderNumber }, query] = await Promise.all([params, searchParams]);
  const order = await getOrderForView(orderNumber);
  if (!order) notFound();

  const [payment, methodResult] = await Promise.all([
    getLatestPayment(order.id),
    getEnabledPaymentMethods(),
  ]);

  let qrDataUrl: string | null = null;
  if (payment?.qr_string) {
    try {
      qrDataUrl = await QRCode.toDataURL(payment.qr_string, { width: 480, margin: 1, color: { dark: "#1f1c18", light: "#ffffff" } });
    } catch {
      qrDataUrl = null;
    }
  }

  const paid = order.payment_status === "PAID";

  return (
    <div className="container-page max-w-5xl py-12">
      <nav className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.1em] text-muted">
        <Link href="/" className="hover:text-ink">Beranda</Link>
        <ChevronRight className="size-3" />
        <Link href="/account/orders" className="hover:text-ink">Pesanan</Link>
        <ChevronRight className="size-3" />
        <span className="text-ink">Pembayaran</span>
      </nav>

      <div className="mt-6 flex flex-col justify-between gap-4 border-b border-ink/10 pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="label-overline text-gold-dark">{paid ? "Selesai" : "Menunggu Pembayaran"}</p>
          <h1 className="mt-2 font-display text-4xl">{paid ? "Terima kasih!" : "Selesaikan Pembayaran"}</h1>
          <p className="mt-2 text-sm text-muted">Nomor pesanan <span className="font-mono text-ink">{order.order_number}</span></p>
        </div>
        <Badge variant={paid ? "success" : order.payment_status === "PENDING" ? "warning" : "default"}>
          {paid ? "Lunas" : ORDER_STATUS_LABELS[order.status] ?? order.status}
        </Badge>
      </div>

      {query.payment_error && !payment && (
        <div className="mt-6 border border-amber-600/25 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Pesanan berhasil dibuat, tetapi instruksi pembayaran belum dapat dibuat. Coba pilih metode pembayaran di bawah.
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_20rem]">
        <div>
          <PaymentPanel
            orderNumber={order.order_number}
            orderStatus={order.status}
            paymentStatus={order.payment_status}
            midtransConfigured={hasMidtransConfig()}
            qrDataUrl={qrDataUrl}
            payment={payment ? {
              id: payment.id,
              status: payment.status,
              methodLabel: payment.method_label,
              paymentType: payment.payment_type,
              bank: payment.bank,
              vaNumber: payment.va_number,
              billKey: payment.bill_key,
              billerCode: payment.biller_code,
              store: payment.store,
              paymentCode: payment.payment_code,
              qrString: payment.qr_string,
              qrUrl: payment.qr_url,
              deeplinkUrl: payment.deeplink_url,
              expiryTime: payment.expiry_time ? new Date(payment.expiry_time).toISOString() : null,
              grossAmount: toNumber(payment.gross_amount),
            } : null}
          />

          {!paid && (!payment || ["FAILED", "EXPIRED", "CANCELLED"].includes(payment.status)) && (
            <div className="mt-5">
              <RetryPaymentForm orderNumber={order.order_number} methods={methodResult.methods.map((method) => ({ id: method.id, label: method.label, group: method.group }))} />
            </div>
          )}
        </div>

        <aside className="h-fit border border-ink/10 bg-white">
          <div className="border-b border-ink/10 px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Ringkasan</h2>
          </div>
          <dl className="space-y-3 p-5 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-muted">Subtotal</dt><dd>{formatRupiah(order.subtotal)}</dd></div>
            {toNumber(order.discount) > 0 && <div className="flex justify-between gap-3 text-success"><dt>Diskon {order.coupon_code ? `(${order.coupon_code})` : ""}</dt><dd>−{formatRupiah(order.discount)}</dd></div>}
            <div className="flex justify-between gap-3"><dt className="text-muted">Pengiriman</dt><dd>{order.shipping_method === "pickup" ? "Ambil di toko" : formatRupiah(order.shipping_cost)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-muted">PPN</dt><dd>{formatRupiah(order.tax)}</dd></div>
            <div className="flex justify-between gap-3 border-t border-ink/10 pt-3 text-base font-semibold"><dt>Total</dt><dd>{formatRupiah(order.grand_total)}</dd></div>
          </dl>
          <div className="border-t border-ink/10 px-5 py-4 text-[0.68rem] leading-relaxed text-muted">
            <p className="flex items-center gap-1.5"><Clock3 className="size-3.5" /> Dibuat {formatDateTime(order.created_at)}</p>
            {order.expires_at && <p className="mt-2">Batas pembayaran {formatDateTime(order.expires_at)}</p>}
          </div>
        </aside>
      </div>

      {paid && (
        <div className="mt-6 flex items-center gap-2 text-sm text-success"><CheckCircle2 className="size-4" /> Pembayaran terverifikasi. Pesanan akan segera diproses.</div>
      )}
    </div>
  );
}
