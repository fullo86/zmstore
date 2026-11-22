import type { Metadata } from "next";
import Link from "next/link";
import { requireCustomer } from "@/lib/auth";
import { getOrdersForUser } from "@/services/order.service";
import { OrderRow } from "@/components/store/order-badges";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Pesanan Saya" };

export default async function AccountOrdersPage() {
  const user = await requireCustomer();
  const orders = await getOrdersForUser(user.id);

  return (
    <div>
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Riwayat</p>
        <h1 className="mt-2 font-display text-4xl">Pesanan Saya</h1>
      </div>
      <div className="mt-6 space-y-3">
        {orders.map((order) => <OrderRow key={order.id} order={order} />)}
        {!orders.length && (
          <div className="border border-dashed border-ink/15 bg-white/50 p-12 text-center">
            <p className="font-display text-2xl">Belum ada pesanan</p>
            <p className="mt-2 text-sm text-muted">Semua pesananmu akan muncul di sini.</p>
            <Link href="/shop" className={cn(buttonVariants(), "mt-5")}>Mulai Belanja</Link>
          </div>
        )}
      </div>
    </div>
  );
}
