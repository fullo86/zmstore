import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Trash2 } from "lucide-react";
import { Category, Brand } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { getProductForAdmin } from "@/services/product.service";
import { deleteVariantAction } from "@/actions/admin/catalog";
import { PageHeader } from "@/components/admin/admin-ui";
import { ProductForm, VariantForm } from "@/components/admin/catalog-forms";
import { StockAdjustForm } from "@/components/admin/order-forms";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";
import { formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Edit Produk" };
export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("products.update");
  const { id } = await params;
  const product = await getProductForAdmin(Number(id));
  if (!product) notFound();

  const [categories, brands] = await Promise.all([
    Category.findAll({ attributes: ["id", "name"], order: [["name", "ASC"]], raw: true }),
    Brand.findAll({ attributes: ["id", "name"], order: [["name", "ASC"]], raw: true }),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1 text-[0.65rem] uppercase tracking-[0.12em] text-muted hover:text-ink">
        <ChevronLeft className="size-3.5" /> Kembali ke produk
      </Link>
      <PageHeader
        title={product.name}
        description={`SKU ${product.sku} · ${product.category?.name ?? "Tanpa kategori"} · ${product.stock} stok`}
        actions={<Link href={`/product/${product.slug}`} className="text-[0.65rem] uppercase tracking-[0.1em] text-gold-dark underline">Lihat di toko</Link>}
      />

      <div className="grid gap-4 xl:grid-cols-[1fr_20rem]">
        <div className="border border-ink/10 bg-white p-5 sm:p-6">
          <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.14em]">Detail Produk</h2>
          <ProductForm
            categories={categories}
            brands={brands}
            product={{
              id: product.id,
              name: product.name,
              slug: product.slug,
              sku: product.sku,
              category_id: product.category_id,
              brand_id: product.brand_id,
              short_description: product.short_description,
              description: product.description,
              price: Number(product.price),
              sale_price: product.sale_price != null ? Number(product.sale_price) : null,
              weight: product.weight,
              stock: product.stock,
              status: product.status,
              is_featured: product.is_featured,
              meta_title: product.meta_title,
              meta_description: product.meta_description,
              images: (product.images ?? []).map((image) => image.url).join("\n"),
            }}
          />
        </div>

        <div className="space-y-4">
          <section className="border border-ink/10 bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Gambar Utama</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(product.images ?? []).slice(0, 4).map((image) => (
                <div key={image.id} className="relative aspect-square overflow-hidden bg-sand">
                  <SafeImage src={image.url} alt={image.alt ?? product.name} fill sizes="140px" className="object-cover" />
                </div>
              ))}
              {!product.images?.length && <p className="col-span-2 text-xs text-muted">Belum ada gambar.</p>}
            </div>
          </section>

          <section className="border border-ink/10 bg-white p-5">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Penyesuaian Stok</h2>
            <div className="mt-3">
              <StockAdjustForm
                productId={product.id}
                variants={(product.variants ?? []).map((variant) => ({ id: variant.id, label: variant.label ?? `${variant.color ?? ""} ${variant.size ?? ""}`.trim(), stock: variant.stock }))}
              />
            </div>
          </section>
        </div>
      </div>

      <section className="mt-4 border border-ink/10 bg-white">
        <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Varian ({product.variants?.length ?? 0})</h2>
        </div>
        <div className="divide-y divide-ink/5">
          {(product.variants ?? []).map((variant) => (
            <div key={variant.id} className="px-5 py-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className="flex size-6 items-center justify-center border border-ink/10" style={{ backgroundColor: variant.color_hex ?? "#efe7db" }} />
                  <div>
                    <p className="text-sm font-medium">{variant.label ?? "-"}</p>
                    <p className="font-mono text-[0.6rem] text-muted">{variant.sku}</p>
                  </div>
                  <Badge variant={variant.stock > 0 ? "success" : "danger"}>{variant.stock} pcs</Badge>
                  <span className="text-xs text-muted">{formatRupiah(variant.price != null ? Number(variant.price) : product.effectivePrice)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <details className="relative">
                    <summary className="flex h-8 cursor-pointer list-none items-center border border-ink/15 px-2.5 text-[0.6rem] uppercase tracking-[0.1em] hover:border-ink [&::-webkit-details-marker]:hidden">Edit</summary>
                    <div className="mt-3 border border-ink/10 bg-cream p-4">
                      <VariantForm
                        productId={product.id}
                        variant={{
                          id: variant.id,
                          size: variant.size,
                          color: variant.color,
                          color_hex: variant.color_hex,
                          sku: variant.sku,
                          price: variant.price != null ? Number(variant.price) : null,
                          stock: variant.stock,
                          label: variant.label ?? "",
                        }}
                      />
                    </div>
                  </details>
                  <AdminActionButton
                    action={deleteVariantAction.bind(null, variant.id, product.id)}
                    label="Hapus"
                    variant="danger"
                    size="sm"
                    className="h-8 px-2.5 text-[0.6rem]"
                    confirmMessage={`Hapus varian "${variant.label ?? variant.sku}"?`}
                  />
                </div>
              </div>
            </div>
          ))}
          {!product.variants?.length && (
            <p className="px-5 py-6 text-sm text-muted">Belum ada varian. Produk dijual sebagai satu SKU.</p>
          )}
        </div>
        <div className="border-t border-ink/10 bg-sand/20 px-5 py-5">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em]"><Trash2 className="hidden size-3.5" /> Tambah Varian Baru</p>
          <VariantForm productId={product.id} />
        </div>
      </section>
    </div>
  );
}
