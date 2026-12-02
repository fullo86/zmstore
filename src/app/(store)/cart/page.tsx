import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, ShoppingBag, Truck } from "lucide-react";
import { getCart } from "@/services/cart.service";
import { getCurrentUser } from "@/lib/auth";
import { getStoreSettings } from "@/lib/settings";
import { getBestSellers } from "@/services/product.service";
import { ProductGrid } from "@/components/store/product-card";
import { CartLineControls } from "@/components/store/cart-line-controls";
import { buttonVariants } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { cn, formatRupiah, toNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Keranjang" };

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/cart");

  const [cart, settings, recommendations] = await Promise.all([getCart(), getStoreSettings(), getBestSellers(4)]);
  const freeShippingMin = toNumber(settings.free_shipping_min);
  const remaining = Math.max(0, freeShippingMin - cart.subtotal);
  const taxPercent = settings.tax_enabled === "true" ? toNumber(settings.tax_percent) : 0;
  const tax = taxPercent ? Math.round((cart.subtotal * taxPercent) / 100) : 0;

  if (!cart.lines.length) {
    return (
      <div className="container-page py-24">
        <div className="mx-auto max-w-md text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-sand"><ShoppingBag className="size-7 text-gold-dark" /></span>
          <h1 className="mt-6 font-display text-4xl">Keranjangmu masih kosong</h1>
          <p className="mt-3 text-sm text-muted">Mulai jelajahi koleksi dan temukan sesuatu yang kamu cintai.</p>
          <Link href="/shop" className={cn(buttonVariants({ size: "lg" }), "mt-7")}>Mulai Belanja <ArrowRight className="size-4" /></Link>
        </div>
        <section className="mt-20">
          <h2 className="text-center font-display text-3xl">Mungkin Kamu Suka</h2>
          <ProductGrid products={recommendations} className="mt-8" />
        </section>
      </div>
    );
  }

  return (
    <div className="container-page py-12 lg:py-16">
      <div className="flex items-end justify-between border-b border-ink/10 pb-6">
        <div>
          <p className="label-overline text-gold-dark">Belanja</p>
          <h1 className="mt-2 font-display text-4xl">Keranjang ({cart.itemCount})</h1>
        </div>
        <Link href="/shop" className="text-[0.68rem] font-semibold uppercase tracking-[0.12em] hover:text-gold">Lanjut belanja</Link>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_23rem]">
        <div>
          {freeShippingMin > 0 && (
            <div className="mb-5 border border-gold/25 bg-gold/5 px-4 py-3 text-sm">
              <p className="flex items-center gap-2"><Truck className="size-4 text-gold-dark" />
                {remaining > 0 ? <>Tambah <strong>{formatRupiah(remaining)}</strong> lagi untuk gratis pengiriman.</> : <>Selamat! Pesananmu memenuhi syarat <strong>gratis pengiriman</strong>.</>}
              </p>
              <div className="mt-2 h-1.5 overflow-hidden bg-sand-dark"><div className="h-full bg-gold transition-all" style={{ width: `${Math.min(100, (cart.subtotal / freeShippingMin) * 100)}%` }} /></div>
            </div>
          )}

          <div className="divide-y divide-ink/10 border-y border-ink/10">
            {cart.lines.map((line) => (
              <div key={line.key} className="flex gap-4 py-5">
                <Link href={`/product/${line.slug}`} className="relative size-24 shrink-0 overflow-hidden bg-sand sm:size-28">
                  {line.image ? <SafeImage src={line.image} alt={line.name} fill sizes="112px" className="object-cover" /> : null}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link href={`/product/${line.slug}`} className="font-display text-lg leading-snug hover:text-gold-dark">{line.name}</Link>
                      {line.variantLabel && <p className="mt-1 text-xs text-muted">{line.variantLabel}</p>}
                      <p className="mt-1 text-xs text-muted">{formatRupiah(line.unitPrice)} / item</p>
                    </div>
                    <p className="shrink-0 text-sm font-semibold">{formatRupiah(line.lineTotal)}</p>
                  </div>
                  <CartLineControls productId={line.productId} variantId={line.variantId} quantity={line.quantity} maxQty={line.maxQty} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="h-fit border border-ink/10 bg-white p-6 lg:sticky lg:top-24">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em]">Ringkasan Pesanan</h2>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatRupiah(cart.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Ongkos kirim</dt><dd className="text-xs text-muted">Dihitung di checkout</dd></div>
            {taxPercent > 0 && <div className="flex justify-between"><dt className="text-muted">PPN {taxPercent}%</dt><dd>{formatRupiah(tax)}</dd></div>}
            <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-semibold"><dt>Estimasi total</dt><dd>{formatRupiah(cart.subtotal + tax)}</dd></div>
          </dl>
          <p className="mt-3 text-[0.68rem] leading-relaxed text-muted">Ongkir final dan kupon dihitung ulang secara aman di halaman checkout.</p>
          <Link href="/checkout" className={cn(buttonVariants({ size: "lg" }), "mt-6 w-full")}>Checkout <ArrowRight className="size-4" /></Link>
          <div className="mt-4 flex items-center justify-center gap-2 text-[0.65rem] uppercase tracking-[0.1em] text-muted"><ShoppingBag className="size-3.5" /> Pembayaran aman via Midtrans</div>
        </aside>
      </div>
    </div>
  );
}
