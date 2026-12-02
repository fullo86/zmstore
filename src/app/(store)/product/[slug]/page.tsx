import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Op } from "sequelize";
import { ChevronRight, Truck, ShieldCheck, RefreshCcw, MessageCircle } from "lucide-react";
import { Order, OrderItem } from "@/models";
import { getProductBySlug, getProductReviews, getRelatedProducts } from "@/services/product.service";
import { getCurrentUser } from "@/lib/auth";
import { isInWishlist } from "@/services/cart.service";
import { ProductGallery } from "@/components/store/product-gallery";
import { AddToCartForm } from "@/components/store/add-to-cart";
import { WishlistButton } from "@/components/store/wishlist-button";
import { RatingStars } from "@/components/store/rating-stars";
import { ProductGrid } from "@/components/store/product-card";
import { ReviewForm } from "@/components/store/review-form";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Produk tidak ditemukan" };
  return {
    title: product.meta_title || product.name,
    description: product.meta_description || product.short_description || undefined,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const user = await getCurrentUser();
  const [reviews, related, wishlisted, reviewableItem] = await Promise.all([
    getProductReviews(product.id),
    getRelatedProducts(product, 4),
    user ? isInWishlist(user.id, product.id) : Promise.resolve(false),
    user
      ? OrderItem.findOne({
          where: { product_id: product.id },
          include: [{ model: Order, as: "order", where: { user_id: user.id, status: { [Op.in]: ["DELIVERED", "COMPLETED"] } }, attributes: ["id"] }],
          order: [["created_at", "DESC"]],
        })
      : Promise.resolve(null),
  ]);

  const images = product.images ?? [];
  const variants = product.variants ?? [];
  const attributes = product.attributeValues ?? [];

  return (
    <>
      <nav className="border-b border-ink/10 bg-white/60">
        <div className="container-page flex items-center gap-2 overflow-x-auto py-3 text-[0.68rem] uppercase tracking-[0.1em] text-muted">
          <Link href="/" className="hover:text-ink">Beranda</Link>
          <ChevronRight className="size-3" />
          <Link href="/shop" className="hover:text-ink">Shop</Link>
          {product.category && (
            <>
              <ChevronRight className="size-3" />
              <Link href={`/category/${product.category.slug}`} className="hover:text-ink">{product.category.name}</Link>
            </>
          )}
          <ChevronRight className="size-3" />
          <span className="truncate text-ink">{product.name}</span>
        </div>
      </nav>

      <section className="container-page py-10 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <ProductGallery images={images.map((i) => ({ id: i.id, url: i.url, alt: i.alt }))} name={product.name} />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && <Link href={`/shop?brand=${product.brand.slug}`} className="label-overline text-gold-dark">{product.brand.name}</Link>}
              {product.is_featured && <Badge variant="dark">Pilihan Editor</Badge>}
              {product.discountPercent > 0 && <Badge variant="danger">Hemat {product.discountPercent}%</Badge>}
            </div>
            <h1 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
            <div className="mt-3 flex flex-wrap items-center gap-4">
              <RatingStars rating={product.rating_avg} count={product.review_count} size="md" />
              <span className="text-xs text-muted">SKU {product.sku}</span>
              <span className={`text-xs font-semibold uppercase tracking-[0.1em] ${product.stock > 0 ? "text-success" : "text-danger"}`}>
                {product.stock > 0 ? "Tersedia" : "Stok habis"}
              </span>
            </div>
            {product.short_description && <p className="mt-5 text-sm leading-relaxed text-ink-soft">{product.short_description}</p>}

            <AddToCartForm
              productId={product.id}
              basePrice={product.effectivePrice}
              loggedIn={Boolean(user)}
              variants={variants.map((v) => ({
                id: v.id,
                size: v.size,
                color: v.color,
                color_hex: v.color_hex,
                price: v.price != null ? Number(v.price) : null,
                stock: v.stock,
                label: v.label,
              }))}
            />

            <div className="mt-4">
              <WishlistButton productId={product.id} initial={wishlisted} loggedIn={Boolean(user)} withLabel />
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 border-y border-ink/10 py-5 text-center">
              <div><Truck className="mx-auto size-5 text-gold" /><p className="mt-2 text-[0.62rem] uppercase tracking-[0.1em]">Kirim 1–4 hari</p></div>
              <div><ShieldCheck className="mx-auto size-5 text-gold" /><p className="mt-2 text-[0.62rem] uppercase tracking-[0.1em]">Pembayaran aman</p></div>
              <div><RefreshCcw className="mx-auto size-5 text-gold" /><p className="mt-2 text-[0.62rem] uppercase tracking-[0.1em]">Retur 7 hari</p></div>
            </div>

            <div className="mt-6 space-y-2 text-xs text-muted">
              <p>Berat: {product.weight} gram</p>
              <p>Kategori: {product.category?.name ?? "-"}</p>
              <p className="flex items-center gap-1.5"><MessageCircle className="size-3.5" /> Butuh bantuan ukuran? Chat layanan pelanggan kami.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-ink/10 bg-white">
        <div className="container-page grid gap-12 py-14 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="label-overline text-gold-dark">Deskripsi</p>
            <h2 className="mt-3 font-display text-3xl">Detail Produk</h2>
            <div className="mt-5 whitespace-pre-line text-sm leading-8 text-ink-soft">{product.description || product.short_description || "Belum ada deskripsi."}</div>

            {attributes.length > 0 && (
              <dl className="mt-8 divide-y divide-ink/10 border-y border-ink/10 text-sm">
                {attributes.map((item) => (
                  <div key={item.id} className="grid grid-cols-[8rem_1fr] gap-4 py-3">
                    <dt className="text-muted">{item.attribute?.name ?? "Atribut"}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="label-overline text-gold-dark">Ulasan</p>
              <p className="text-xs text-muted">{product.review_count} ulasan</p>
            </div>
            <div className="mt-4 flex items-end gap-3">
              <span className="font-display text-5xl">{Number(product.rating_avg).toFixed(1)}</span>
              <div className="pb-1"><RatingStars rating={product.rating_avg} size="md" /><p className="mt-1 text-[0.65rem] text-muted">dari 5 bintang</p></div>
            </div>

            {reviewableItem && (
              <div className="mt-6 border border-ink/10 bg-cream p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em]">Tulis Ulasanmu</p>
                <ReviewForm productId={product.id} orderItemId={reviewableItem.id} />
              </div>
            )}

            <div className="mt-6 max-h-[28rem] space-y-5 overflow-y-auto pr-2">
              {reviews.map((review) => (
                <article key={review.id} className="border-b border-ink/10 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold">{review.user?.name ?? "Pelanggan"}</p>
                    <span className="text-[0.65rem] text-muted">{formatDate(review.created_at)}</span>
                  </div>
                  <RatingStars rating={review.rating} className="mt-1" />
                  {review.title && <p className="mt-2 text-sm font-medium">{review.title}</p>}
                  {review.comment && <p className="mt-1 text-sm leading-relaxed text-ink-soft">{review.comment}</p>}
                </article>
              ))}
              {!reviews.length && <p className="text-sm text-muted">Belum ada ulasan untuk produk ini.</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex items-end justify-between">
          <div><p className="label-overline text-gold-dark">Kamu Mungkin Suka</p><h2 className="mt-3 font-display text-3xl">Lengkapi Gaya Ini</h2></div>
          <Link href="/shop" className="text-[0.68rem] uppercase tracking-[0.14em] text-gold-dark hover:text-ink">Semua produk</Link>
        </div>
        <ProductGrid products={related} className="mt-8" />
      </section>
    </>
  );
}
