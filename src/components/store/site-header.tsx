import Link from "next/link";
import { Search, ShoppingBag, UserRound, Heart, Menu } from "lucide-react";
import type { AuthUser } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";
import { getStoreSettings } from "@/lib/settings";

const navItems = [
  { href: "/", label: "Beranda" },
  { href: "/shop", label: "Semua Produk" },
  { href: "/category/women", label: "Women" },
  { href: "/category/men", label: "Men" },
  { href: "/category/accessories", label: "Accessories" },
  { href: "/shop?sale=1&sort=popular", label: "Sale" },
];

export async function SiteHeader({ user, cartCount }: { user: AuthUser | null; cartCount: number }) {
  const settings = await getStoreSettings();
  const freeShipping = Number(settings.free_shipping_min || 0);

  return (
    <>
      <div className="overflow-hidden border-b border-ink/10 bg-ink py-2 text-cream">
        <div className="container-page flex items-center justify-between gap-4 text-[0.65rem] uppercase tracking-[0.16em]">
          <p className="truncate">
            Gratis pengiriman untuk belanja min. Rp {freeShipping.toLocaleString("id-ID")}
          </p>
          <div className="hidden shrink-0 items-center gap-5 sm:flex">
            <Link href="/account/orders" className="hover:text-gold">Lacak Pesanan</Link>
            <Link href="/contact" className="hover:text-gold">Bantuan</Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/95 backdrop-blur-md">
        <div className="container-page">
          <div className="flex h-[4.5rem] items-center justify-between gap-4">
            <div className="flex items-center gap-3 lg:hidden">
              <details className="group relative">
                <summary className="flex size-10 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden" aria-label="Buka menu">
                  <Menu className="size-5" />
                </summary>
                <div className="fixed inset-x-0 top-[4.5rem] z-50 border-b border-ink/10 bg-cream p-5 shadow-xl">
                  <nav className="grid gap-1">
                    {navItems.map((item) => (
                      <Link key={item.href} href={item.href} className="border-b border-ink/5 py-3 font-display text-2xl">
                        {item.label}
                      </Link>
                    ))}
                    <Link href={user ? "/account" : "/login"} className="py-3 text-sm font-semibold uppercase tracking-[0.14em]">
                      {user ? `Akun ${user.name.split(" ")[0]}` : "Masuk / Daftar"}
                    </Link>
                  </nav>
                </div>
              </details>
            </div>

            <nav className="hidden items-center gap-7 lg:flex">
              {navItems.slice(0, 5).map((item) => (
                <Link key={item.href} href={item.href} className="link-underline text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-ink-soft hover:text-ink">
                  {item.label}
                </Link>
              ))}
            </nav>

            <Link href="/" className="absolute left-1/2 -translate-x-1/2 text-center">
              <span className="font-display text-[1.7rem] font-semibold tracking-[0.18em] sm:text-[2rem]">ZMSTORE</span>
              <span className="hidden text-[0.5rem] uppercase tracking-[0.4em] text-muted sm:block">Modern Fashion</span>
            </Link>

            <div className="flex items-center gap-1 sm:gap-2">
              <details className="group relative hidden md:block">
                <summary className="flex size-10 cursor-pointer list-none items-center justify-center [&::-webkit-details-marker]:hidden" aria-label="Cari produk">
                  <Search className="size-[1.15rem]" />
                </summary>
                <div className="absolute right-0 top-12 w-80 border border-ink/10 bg-white p-4 shadow-2xl">
                  <form action="/shop" method="get" className="flex">
                    <input name="q" placeholder="Cari produk…" className="h-10 min-w-0 flex-1 border border-ink/15 px-3 text-sm outline-none focus:border-ink" autoFocus />
                    <button className="h-10 bg-ink px-4 text-cream" aria-label="Cari"><Search className="size-4" /></button>
                  </form>
                </div>
              </details>

              <Link href={user ? "/account" : "/login"} className="flex size-10 items-center justify-center hover:text-gold" aria-label="Akun">
                <UserRound className="size-[1.15rem]" />
              </Link>
              <Link href="/wishlist" className="hidden size-10 items-center justify-center hover:text-gold sm:flex" aria-label="Wishlist">
                <Heart className="size-[1.15rem]" />
              </Link>
              <Link href="/cart" className="relative flex size-10 items-center justify-center hover:text-gold" aria-label={`Keranjang, ${cartCount} item`}>
                <ShoppingBag className="size-[1.15rem]" />
                {cartCount > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-gold text-[0.55rem] font-bold text-white">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-ink/5 bg-white/50 md:hidden">
          <form action="/shop" method="get" className="container-page flex items-center gap-2 py-2">
            <Search className="size-4 text-muted" />
            <input name="q" placeholder="Cari produk impianmu…" className="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none" />
          </form>
        </div>
      </header>

      {user && (
        <div className="hidden border-b border-ink/5 bg-sand/40 lg:block">
          <div className="container-page flex items-center justify-between py-1.5 text-[0.65rem] uppercase tracking-[0.14em] text-muted">
            <span>Halo, {user.name}</span>
            <div className="flex items-center gap-4">
              <Link href="/account/orders" className="hover:text-ink">Pesanan Saya</Link>
              <Link href="/account/profile" className="hover:text-ink">Profil</Link>
              {["SUPER_ADMIN", "ADMIN", "STAFF"].includes(user.role) && <Link href="/admin/dashboard" className="text-gold-dark hover:text-ink">Dashboard Admin</Link>}
              <form action={logoutAction}><button className="hover:text-ink">Keluar</button></form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
