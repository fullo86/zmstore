import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import type { ProductListParams } from "@/services/product.service";
import { getCatalogFilters, listProducts } from "@/services/product.service";
import { ProductGrid } from "@/components/store/product-card";
import { SortSelect } from "@/components/store/sort-select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, formatRupiah } from "@/lib/utils";

export type SearchParams = Record<string, string | string[] | undefined>;

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function many(value: string | string[] | undefined) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function parseListParams(params: SearchParams, category?: string): ProductListParams {
  return {
    page: Number(one(params.page)) || 1,
    category,
    brands: many(params.brand),
    sizes: many(params.size),
    colors: many(params.color),
    minPrice: one(params.min_price) ? Number(one(params.min_price)) : undefined,
    maxPrice: one(params.max_price) ? Number(one(params.max_price)) : undefined,
    search: one(params.q) || undefined,
    sort: (one(params.sort) as ProductListParams["sort"]) || "newest",
    featured: one(params.featured) === "1",
    inStock: one(params.in_stock) === "1",
  };
}

function buildQuery(params: SearchParams, updates: Record<string, string | string[] | undefined>) {
  const next = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (key in updates) continue;
    if (Array.isArray(value)) value.forEach((v) => next.append(key, v));
    else if (value) next.set(key, value);
  }
  for (const [key, value] of Object.entries(updates)) {
    if (Array.isArray(value)) value.forEach((v) => next.append(key, v));
    else if (value) next.set(key, value);
  }
  const qs = next.toString();
  return qs ? `?${qs}` : "";
}

export async function CatalogView({
  params,
  categorySlug,
  basePath = "/shop",
  title,
  description,
}: {
  params: SearchParams;
  categorySlug?: string;
  basePath?: string;
  title: string;
  description?: string | null;
}) {
  const listParams = parseListParams(params, categorySlug);
  if (one(params.sale) === "1") {
    listParams.minPrice = listParams.minPrice;
  }

  const [result, filters] = await Promise.all([
    listProducts(listParams),
    getCatalogFilters(categorySlug),
  ]);

  const currentBrands = many(params.brand);
  const currentSizes = many(params.size);
  const currentColors = many(params.color);
  const activeCount = currentBrands.length + currentSizes.length + currentColors.length + (one(params.min_price) ? 1 : 0) + (one(params.max_price) ? 1 : 0);

  const pageLink = (page: number) => `${basePath}${buildQuery(params, { page: String(page) })}`;
  const chipLink = (key: string, value: string) => {
    const values = many(params[key]);
    const next = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
    return `${basePath}${buildQuery(params, { [key]: next.length ? next : undefined, page: undefined })}`;
  };

  return (
    <div className="container-page py-12">
      <div className="border-b border-ink/10 pb-8">
        <p className="label-overline text-gold-dark">Katalog</p>
        <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl">{title}</h1>
            {description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>}
          </div>
          <p className="text-xs uppercase tracking-[0.12em] text-muted">{result.count} produk</p>
        </div>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[16rem_1fr]">
        <aside className="space-y-8">
          <details open className="group border-b border-ink/10 pb-6">
            <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2"><SlidersHorizontal className="size-4" /> Filter</span>
              {activeCount > 0 && <Badge variant="gold">{activeCount}</Badge>}
            </summary>

            <div className="mt-5 space-y-7">
              <form action={basePath} method="get" className="space-y-5">
                {categorySlug && <input type="hidden" name="category" value={categorySlug} />}
                {one(params.q) && <input type="hidden" name="q" value={one(params.q)} />}
                {one(params.sort) && <input type="hidden" name="sort" value={one(params.sort)} />}

                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink">Brand</p>
                  <div className="mt-3 space-y-2.5">
                    {filters.brands.map((brand) => (
                      <label key={brand.slug} className="flex cursor-pointer items-center justify-between gap-2 text-sm text-ink-soft">
                        <span className="flex items-center gap-2">
                          <input type="checkbox" name="brand" value={brand.slug} defaultChecked={currentBrands.includes(brand.slug)} className="size-3.5 accent-ink" />
                          {brand.name}
                        </span>
                        <span className="text-[0.65rem] text-muted">{brand.count}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink">Harga</p>
                  <div className="mt-3 flex items-center gap-2">
                    <Input name="min_price" type="number" min={0} placeholder={String(filters.priceRange.min)} defaultValue={one(params.min_price)} className="h-9 text-xs" />
                    <span className="text-muted">–</span>
                    <Input name="max_price" type="number" min={0} placeholder={String(filters.priceRange.max)} defaultValue={one(params.max_price)} className="h-9 text-xs" />
                  </div>
                  <p className="mt-2 text-[0.65rem] text-muted">Rentang {formatRupiah(filters.priceRange.min)} – {formatRupiah(filters.priceRange.max)}</p>
                </div>

                <label className="flex items-center gap-2 text-sm text-ink-soft">
                  <input type="checkbox" name="in_stock" value="1" defaultChecked={one(params.in_stock) === "1"} className="size-3.5 accent-ink" />
                  Hanya produk tersedia
                </label>

                <Button type="submit" size="sm" className="w-full">Terapkan Filter</Button>
              </form>

              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink">Ukuran</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {filters.sizes.map((size) => (
                    <Link key={size} href={chipLink("size", size)} className={cn("flex h-8 min-w-8 items-center justify-center border px-2 text-xs transition-colors", currentSizes.includes(size) ? "border-ink bg-ink text-cream" : "border-ink/20 hover:border-ink")}>
                      {size}
                    </Link>
                  ))}
                  {!filters.sizes.length && <span className="text-xs text-muted">Tidak tersedia</span>}
                </div>
              </div>

              <div>
                <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink">Warna</p>
                <div className="mt-3 space-y-2">
                  {filters.colors.map((color) => (
                    <Link key={color.name} href={chipLink("color", color.name)} className={cn("flex items-center gap-2 text-sm", currentColors.includes(color.name) ? "text-ink" : "text-muted hover:text-ink")}>
                      <span className="size-4 border border-ink/20" style={{ backgroundColor: color.hex ?? "#ddd" }} />
                      {color.name}
                      {currentColors.includes(color.name) && <span className="ml-auto text-[0.6rem] uppercase tracking-widest">Aktif</span>}
                    </Link>
                  ))}
                </div>
              </div>

              {activeCount > 0 && (
                <Link href={basePath} className="block text-center text-[0.65rem] uppercase tracking-[0.14em] text-gold-dark underline">
                  Reset semua filter
                </Link>
              )}
            </div>
          </details>
        </aside>

        <div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted">
              Menampilkan <span className="text-ink">{result.rows.length}</span> dari {result.count} produk
            </p>
            <div className="flex items-center gap-2">
              <span className="hidden text-[0.65rem] uppercase tracking-[0.12em] text-muted sm:inline">Urutkan</span>
              <SortSelect value={listParams.sort ?? "newest"} />
            </div>
          </div>

          <ProductGrid products={result.rows} className="lg:grid-cols-3 xl:grid-cols-4" />

          {result.totalPages > 1 && (
            <nav className="mt-14 flex items-center justify-center gap-2" aria-label="Paginasi">
              {result.page > 1 && <Link href={pageLink(result.page - 1)} className="border border-ink/15 px-4 py-2 text-xs uppercase tracking-widest hover:border-ink">Sebelumnya</Link>}
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).slice(Math.max(0, result.page - 3), result.page + 2).map((page) => (
                <Link key={page} href={pageLink(page)} className={cn("flex size-10 items-center justify-center border text-sm", page === result.page ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink")}>{page}</Link>
              ))}
              {result.page < result.totalPages && <Link href={pageLink(result.page + 1)} className="border border-ink/15 px-4 py-2 text-xs uppercase tracking-widest hover:border-ink">Berikutnya</Link>}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
