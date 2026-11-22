import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { getOrderForView } from "@/services/order.service";
import { OrderDetail } from "@/components/store/order-detail";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Status Pesanan" };
export const dynamic = "force-dynamic";

/**
 * Public order status page.
 * - Logged-in owners are authorised by session.
 * - Guests are authorised by the scoped `zms_guest_orders` cookie
 *   (legacy `lmr_guest_orders` is still accepted during the transition).
 * - Anyone else receives a 404 so order existence is not leaked.
 */
export default async function OrderStatusPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const order = await getOrderForView(orderNumber);
  if (!order) notFound();

  const user = await getCurrentUser();
  const isOwner = Boolean(user && order.user_id === user.id);
  const canCancel =
    isOwner &&
    ["PENDING", "PROCESSING"].includes(order.status) &&
    order.payment_status !== "PAID";

  return (
    <div className="container-page py-10">
      <nav className="flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.1em] text-muted">
        {user ? (
          <Link href="/account/orders" className="hover:text-ink">Pesanan Saya</Link>
        ) : (
          <Link href="/" className="hover:text-ink">Beranda</Link>
        )}
        <ChevronRight className="size-3" />
        <span className="text-ink">{order.order_number}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-b border-ink/10 pb-5">
        <div>
          <p className="label-overline text-gold-dark">Status Pesanan</p>
          <h1 className="mt-2 font-display text-4xl">{order.order_number}</h1>
        </div>
        {order.payment_status !== "PAID" && (
          <Link href={`/payment/${order.order_number}`} className={cn(buttonVariants({ size: "sm" }))}>
            Lihat Pembayaran
          </Link>
        )}
      </div>

      <div className="mt-6">
        <OrderDetail order={order} canCancel={canCancel} />
      </div>

      {!user && (
        <p className="mt-6 border border-ink/10 bg-white p-4 text-xs leading-relaxed text-muted">
          Simpan tautan halaman ini untuk memantau pesanan. Untuk riwayat lengkap,{" "}
          <Link href="/login" className="text-gold-dark underline">masuk ke akun</Link>{" "}
          atau{" "}
          <Link href="/register" className="text-gold-dark underline">daftar</Link>.
        </p>
      )}
    </div>
  );
}
