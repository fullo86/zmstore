import Link from "next/link";
import type { Product } from "@/models";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { Price } from "@/components/store/price";
import { RatingStars } from "@/components/store/rating-stars";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const image = product.images?.find((i) => i.is_primary)?.url ?? product.images?.[0]?.url;
  const discount = product.discountPercent;
  return (
    <article className="group relative flex flex-col">
      <Link href={`/product/${product.slug}`} className="relative block aspect-[3/4] overflow-hidden bg-sand">
        {image ? (
          <SafeImage
            src={image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-muted">Tanpa gambar</div>
        )}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && <Badge variant="danger">-{discount}%</Badge>}
          {product.is_featured && <Badge variant="dark">Pilihan</Badge>}
          {product.stock <= 0 && <Badge variant="warning">Habis</Badge>}
        </div>
        <span className="absolute inset-x-3 bottom-3 translate-y-3 bg-white/95 py-2.5 text-center text-[0.68rem] font-semibold uppercase tracking-[0.18em] opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Lihat Produk
        </span>
      </Link>

      <div className="pt-4">
        <p className="label-overline text-muted">{product.brand?.name ?? product.category?.name ?? "ZMSTORE"}</p>
        <h3 className="mt-1.5 font-display text-[1.05rem] leading-snug">
          <Link href={`/product/${product.slug}`} className="link-underline">
            {product.name}
          </Link>
        </h3>
        <div className="mt-2 flex items-center justify-between gap-2">
          <Price price={product.effectivePrice} compareAt={product.sale_price != null ? product.price : null} size="sm" />
          <RatingStars rating={product.rating_avg} />
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, className = "" }: { products: Product[]; className?: string }) {
  if (!products.length) {
    return (
      <div className="border border-dashed border-ink/15 bg-white/50 px-6 py-20 text-center">
        <p className="font-display text-2xl">Belum ada produk</p>
        <p className="mt-2 text-sm text-muted">Coba ubah filter atau kata kunci pencarianmu.</p>
      </div>
    );
  }
  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4 ${className}`}>
      {products.map((product, i) => (
        <ProductCard key={product.id} product={product} priority={i < 4} />
      ))}
    </div>
  );
}
