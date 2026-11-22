import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Heart, Package, MapPin, Wallet } from "lucide-react";
import { requireCustomer } from "@/lib/auth";
import { getOrdersForUser } from "@/services/order.service";
import { listUserAddresses } from "@/services/customer.service";
import { getWishlist } from "@/services/cart.service";
import { OrderRow } from "@/components/store/order-badges";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatRupiah, toNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Akun" };

export default async function AccountPage() {
  const user = await requireCustomer();
  const [orders, addresses, wishlist] = await Promise.all([
    getOrdersForUser(user.id),
    listUserAddresses(user.id),
    getWishlist(user.id),
  ]);

  const paid = orders.filter((order) => order.payment_status === "PAID");
  const spending = paid.reduce((sum, order) => sum + toNumber(order.grand_total), 0);

  return (
    <div>
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Dashboard</p>
        <h1 className="mt-2 font-display text-4xl">Halo, {user.name.split(" ")[0]}</h1>
        <p className="mt-2 text-sm text-muted">Kelola pesanan, alamat, dan preferensi akunmu di satu tempat.</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-1 border border-ink/10 bg-ink/10 lg:grid-cols-4">
        {[
          { icon: Package, label: "Total Pesanan", value: String(orders.length), href: "/account/orders" },
          { icon: Wallet, label: "Total Belanja", value: formatRupiah(spending), href: "/account/orders" },
          { icon: Heart, label: "Wishlist", value: String(wishlist.length), href: "/wishlist" },
          { icon: MapPin, label: "Alamat", value: String(addresses.length), href: "/account/addresses" },
        ].map((item) => (
          <Link key={item.label} href={item.href} className="bg-white p-5 transition-colors hover:bg-sand/40">
            <item.icon className="size-5 text-gold-dark" />
            <p className="mt-4 text-[0.62rem] uppercase tracking-[0.12em] text-muted">{item.label}</p>
            <p className="mt-1 font-display text-2xl">{item.value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-8 flex items-end justify-between">
        <h2 className="font-display text-2xl">Pesanan Terbaru</h2>
        <Link href="/account/orders" className={cn(buttonVariants({ variant: "link" }))}>Lihat semua <ArrowRight className="size-3.5" /></Link>
      </div>
      <div className="mt-4 space-y-3">
        {orders.slice(0, 3).map((order) => <OrderRow key={order.id} order={order} />)}
        {!orders.length && (
          <div className="border border-dashed border-ink/15 bg-white/50 p-10 text-center">
            <p className="font-display text-xl">Belum ada pesanan</p>
            <p className="mt-2 text-sm text-muted">Temukan koleksi favoritmu dan mulai belanja.</p>
            <Link href="/shop" className={cn(buttonVariants({ size: "sm" }), "mt-5")}>Belanja Sekarang</Link>
          </div>
        )}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link href="/account/addresses" className="flex items-center justify-between border border-ink/10 bg-white p-5 hover:border-ink/30">
          <span><span className="text-xs font-semibold uppercase tracking-[0.12em]">Alamat Pengiriman</span><span className="mt-1 block text-xs text-muted">{addresses.find((a) => a.is_default)?.label ?? "Belum ada alamat utama"}</span></span>
          <ArrowRight className="size-4 text-gold-dark" />
        </Link>
        <Link href="/account/profile" className="flex items-center justify-between border border-ink/10 bg-white p-5 hover:border-ink/30">
          <span><span className="text-xs font-semibold uppercase tracking-[0.12em]">Keamanan Akun</span><span className="mt-1 block text-xs text-muted">Perbarui profil & password</span></span>
          <ArrowRight className="size-4 text-gold-dark" />
        </Link>
      </div>
    </div>
  );
}
