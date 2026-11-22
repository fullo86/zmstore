import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getWishlist } from "@/services/cart.service";
import { ProductCard } from "@/components/store/product-card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/wishlist");
  if (user.role !== "CUSTOMER") redirect("/admin/dashboard");

  const items = await getWishlist(user.id);
  const products = items.map((item) => item.product).filter((product): product is NonNullable<typeof product> => Boolean(product));

  return (
    <div className="container-page py-12">
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Disimpan</p>
        <h1 className="mt-2 font-display text-4xl">Wishlist</h1>
        <p className="mt-2 text-sm text-muted">{products.length} produk yang kamu simpan.</p>
      </div>

      {products.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="mt-8 border border-dashed border-ink/15 bg-white/50 p-16 text-center">
          <p className="font-display text-3xl">Wishlist masih kosong</p>
          <p className="mt-2 text-sm text-muted">Simpan produk favoritmu dengan menekan ikon hati.</p>
          <Link href="/shop" className={cn(buttonVariants(), "mt-6")}>Jelajahi Koleksi</Link>
        </div>
      )}
    </div>
  );
}
