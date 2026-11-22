import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { requireCustomer } from "@/lib/auth";
import { getOrderForView } from "@/services/order.service";
import { OrderDetail } from "@/components/store/order-detail";

export const metadata: Metadata = { title: "Detail Pesanan" };

export default async function AccountOrderDetailPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const user = await requireCustomer();
  const { orderNumber } = await params;
  const order = await getOrderForView(orderNumber);
  if (!order || order.user_id !== user.id) notFound();

  const canCancel = ["PENDING", "PROCESSING"].includes(order.status) && order.payment_status !== "PAID";

  return (
    <div>
      <nav className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.1em] text-muted">
        <Link href="/account/orders" className="hover:text-ink">Pesanan</Link>
        <ChevronRight className="size-3" />
        <span className="text-ink">{order.order_number}</span>
      </nav>
      <div className="mt-4 border-b border-ink/10 pb-5">
        <h1 className="font-display text-4xl">Detail Pesanan</h1>
      </div>
      <div className="mt-6"><OrderDetail order={order} canCancel={canCancel} /></div>
    </div>
  );
}
