import Link from "next/link";
import { ArrowRight, Truck, ShieldCheck, RefreshCcw, Sparkles } from "lucide-react";
import { Op } from "sequelize";
import { Banner } from "@/models";
import { getActiveCategories } from "@/services/category.service";
import { getBestSellers, getNewArrivals, getSaleProducts } from "@/services/product.service";
import { getActiveCouponsForDisplay } from "@/services/coupon.service";
import { ProductGrid } from "@/components/store/product-card";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { buttonVariants } from "@/components/ui/button";
import { SafeImage } from "@/components/ui/safe-image";
import { cn, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function getBanners() {
  const now = new Date();
  return Banner.findAll({
    where: {
      is_active: true,
      [Op.and]: [
        { [Op.or]: [{ starts_at: null }, { starts_at: { [Op.lte]: now } }] },
        { [Op.or]: [{ expires_at: null }, { expires_at: { [Op.gte]: now } }] },
      ],
    },
    order: [["display_order", "ASC"]],
  });
}

export default async function HomePage() {
  const [banners, categories, newArrivals, bestSellers, saleProducts, coupons] = await Promise.all([
    getBanners(),
    getActiveCategories(),
    getNewArrivals(8),
    getBestSellers(4),
    getSaleProducts(4),
    getActiveCouponsForDisplay(),
  ]);

  const hero = banners.find((b) => b.position === "hero");
  const promo = banners.find((b) => b.position === "promo");
  const secondPromo = banners.filter((b) => b.position === "promo")[1];
  const categoryCards = categories.roots.filter((c) => ["women", "men", "accessories", "shoes"].includes(c.slug));

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-sand">
        <div className="container-page grid min-h-[36rem] items-center gap-10 py-14 lg:grid-cols-2 lg:py-0">
          <div className="order-2 animate-fade-up lg:order-1 lg:py-24">
            <p className="label-overline text-gold-dark">{hero?.badge ?? "Spring / Summer 2026"}</p>
            <h1 className="mt-5 max-w-xl font-display text-5xl leading-[1.02] sm:text-6xl xl:text-7xl">
              {hero?.title ?? "Modern Fashion, Timeless Elegance"}
            </h1>
            <p className="mt-6 max-w-md text-[0.95rem] leading-relaxed text-ink-soft">
              {hero?.subtitle ?? "Siluet ringan, bahan alami, dan warna netral untuk hari-hari yang lebih hangat."}
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link href={hero?.cta_url ?? "/shop"} className={cn(buttonVariants({ size: "lg" }))}>
                {hero?.cta_text ?? "Belanja Sekarang"} <ArrowRight className="size-4" />
              </Link>
              <Link href="/category/women" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>
                Koleksi Wanita
              </Link>
            </div>
            <div className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-ink/10 pt-6">
              <div><p className="font-display text-2xl">18+</p><p className="mt-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted">Produk Kurasi</p></div>
              <div><p className="font-display text-2xl">4.8</p><p className="mt-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted">Rating Pelanggan</p></div>
              <div><p className="font-display text-2xl">24/7</p><p className="mt-1 text-[0.65rem] uppercase tracking-[0.14em] text-muted">Layanan Chat</p></div>
            </div>
          </div>

          <div className="relative order-1 h-[26rem] lg:order-2 lg:h-[40rem] lg:translate-x-8">
            <div className="absolute inset-0 lg:left-10">
              <SafeImage
                src={hero?.image ?? "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=85"}
                alt={hero?.title ?? "Koleksi ZMSTORE"}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-6 left-0 hidden max-w-[13rem] bg-cream p-5 shadow-xl lg:block">
              <Sparkles className="size-5 text-gold" />
              <p className="mt-3 font-display text-lg leading-snug">Dibuat dengan bahan pilihan & penuh perhatian.</p>
              <Link href="/shop" className="mt-3 inline-flex items-center gap-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-gold-dark">
                Jelajahi <ArrowRight className="size-3" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Service strip */}
      <section className="border-b border-ink/10 bg-white">
        <div className="container-page grid grid-cols-2 gap-6 py-7 md:grid-cols-4">
          {[
            { icon: Truck, title: "Gratis Ongkir", text: "Min. belanja Rp 750.000" },
            { icon: ShieldCheck, title: "Pembayaran Aman", text: "Diproses Midtrans" },
            { icon: RefreshCcw, title: "Retur 7 Hari", text: "Syarat & ketentuan berlaku" },
            { icon: Sparkles, title: "Kurasi Kualitas", text: "Material pilihan" },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3">
              <item.icon className="mt-0.5 size-5 shrink-0 text-gold" />
              <div><p className="text-xs font-semibold uppercase tracking-[0.1em]">{item.title}</p><p className="mt-0.5 text-[0.7rem] text-muted">{item.text}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-page py-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="label-overline text-gold-dark">Kategori</p>
            <h2 className="mt-3 font-display text-4xl">Temukan Gaya Kamu</h2>
          </div>
          <Link href="/shop" className="hidden items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.14em] hover:text-gold sm:flex">
            Semua Kategori <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {categoryCards.map((category, index) => (
            <Link
              key={category.id}
              href={`/category/${category.slug}`}
              className={cn("group relative overflow-hidden bg-sand", index === 0 ? "col-span-2 row-span-2 aspect-[4/3] lg:aspect-auto" : "aspect-[4/5]")}
            >
              {category.image && (
                <SafeImage src={category.image} alt={category.name} fill sizes="(max-width: 768px) 50vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-cream">
                <div>
                  <p className="label-overline text-cream/70">Koleksi</p>
                  <h3 className="mt-1 font-display text-2xl">{category.name}</h3>
                </div>
                <span className="flex size-9 items-center justify-center border border-cream/40 transition-colors group-hover:bg-cream group-hover:text-ink"><ArrowRight className="size-4" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-page pb-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="label-overline text-gold-dark">Baru Datang</p>
            <h2 className="mt-3 font-display text-4xl">Koleksi Terbaru</h2>
          </div>
          <Link href="/shop?sort=newest" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden sm:inline-flex")}>Lihat Semua</Link>
        </div>
        <ProductGrid products={newArrivals} className="mt-9" />
      </section>

      {/* Editorial promo */}
      <section className="bg-ink text-cream">
        <div className="container-page grid items-center gap-10 py-16 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="relative aspect-[16/10] overflow-hidden">
            {promo?.image && <SafeImage src={promo.image} alt={promo.title} fill sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover" />}
          </div>
          <div>
            <p className="label-overline text-gold">{promo?.badge ?? "Editor's Picks"}</p>
            <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">{promo?.title ?? "The Soft Tailoring Edit"}</h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/70">{promo?.description ?? "Kapsul wardrobe yang mudah dipadupadankan dari pagi hingga malam."}</p>
            <Link href={promo?.cta_url ?? "/shop"} className={cn(buttonVariants({ variant: "gold", size: "lg" }), "mt-8")}>
              {promo?.cta_text ?? "Shop the Edit"} <ArrowRight className="size-4" />
            </Link>
            {coupons[0] && (
              <div className="mt-10 flex flex-wrap items-center gap-3 border-t border-cream/15 pt-6 text-sm">
                <span className="text-cream/60">Gunakan kode</span>
                <span className="border border-dashed border-gold/60 px-3 py-1 font-mono text-sm tracking-[0.12em] text-gold">{coupons[0].code}</span>
                <span className="text-cream/60">hemat hingga {coupons[0].discount_type === "percentage" ? `${Number(coupons[0].value)}%` : formatRupiah(Number(coupons[0].value))}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Best sellers + sale */}
      <section className="container-page py-20">
        <div className="grid gap-14 lg:grid-cols-[2fr_1fr]">
          <div>
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-3xl sm:text-4xl">Paling Dicari</h2>
              <Link href="/shop?sort=popular" className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-gold-dark hover:text-ink">Lihat semua</Link>
            </div>
            <ProductGrid products={bestSellers} className="mt-7 lg:grid-cols-2" />
          </div>

          <aside className="relative flex min-h-[30rem] flex-col justify-end overflow-hidden bg-sand p-7">
            {secondPromo?.image && <SafeImage src={secondPromo.image} alt={secondPromo.title} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover" />}
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
            <div className="relative text-cream">
              <p className="label-overline text-gold">{secondPromo?.badge ?? "Bags"}</p>
              <h2 className="mt-3 font-display text-3xl">{secondPromo?.title ?? "Tas untuk Setiap Hari"}</h2>
              <p className="mt-3 text-sm text-cream/75">{secondPromo?.subtitle}</p>
              <Link href={secondPromo?.cta_url ?? "/category/bags"} className="mt-5 inline-flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-cream">
                {secondPromo?.cta_text ?? "Lihat Koleksi"} <ArrowRight className="size-4" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Sale */}
      <section className="border-y border-ink/10 bg-blush/40 py-20">
        <div className="container-page">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="label-overline text-gold-dark">Penawaran Terbatas</p>
              <h2 className="mt-3 font-display text-4xl">Harga Spesial</h2>
            </div>
            <Link href="/shop?sale=1" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden sm:inline-flex")}>Semua Sale</Link>
          </div>
          <ProductGrid products={saleProducts} className="mt-9" />
        </div>
      </section>

      {/* Newsletter */}
      <section className="container-page py-20">
        <div className="grid items-center gap-10 border border-ink/10 bg-white p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <p className="label-overline text-gold-dark">Surat dari ZMSTORE</p>
            <h2 className="mt-4 font-display text-4xl">Jadilah yang Pertama Tahu</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Koleksi baru, cerita di balik koleksi, dan penawaran khusus — langsung ke inbox kamu. Tanpa spam, janji.
            </p>
          </div>
          <div className="lg:pl-10">
            <NewsletterForm />
            <p className="mt-3 text-[0.7rem] text-muted">Dengan berlangganan, kamu menyetujui kebijakan privasi kami.</p>
          </div>
        </div>
      </section>
    </>
  );
}
