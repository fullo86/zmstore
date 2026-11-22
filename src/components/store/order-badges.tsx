import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/utils";

export function OrderStatusBadge({ status }: { status: string }) {
  const variant = status === "COMPLETED" || status === "DELIVERED" ? "success" : status === "CANCELLED" ? "danger" : status === "SHIPPED" ? "info" : status === "PENDING" ? "warning" : "default";
  return <Badge variant={variant}>{ORDER_STATUS_LABELS[status] ?? status}</Badge>;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const variant = status === "PAID" ? "success" : ["FAILED", "EXPIRED", "CANCELLED"].includes(status) ? "danger" : status === "PENDING" ? "warning" : "default";
  return <Badge variant={variant}>{PAYMENT_STATUS_LABELS[status] ?? status}</Badge>;
}

export function OrderRow({ order }: { order: { order_number: string; status: string; payment_status: string; grand_total: number; created_at: Date; items?: { product_name: string; quantity: number }[] } }) {
  return (
    <Link href={`/order/${order.order_number}`} className="block border border-ink/10 bg-white p-4 transition-colors hover:border-ink/30">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-sm">{order.order_number}</p>
        <div className="flex gap-2"><OrderStatusBadge status={order.status} /><PaymentStatusBadge status={order.payment_status} /></div>
      </div>
      <p className="mt-2 truncate text-xs text-muted">{order.items?.map((item) => `${item.product_name} ×${item.quantity}`).join(", ") || "Tidak ada item"}</p>
      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-xs text-muted">{new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(order.created_at))}</span>
        <span className="font-semibold">Rp {Number(order.grand_total).toLocaleString("id-ID")}</span>
      </div>
    </Link>
  );
}
