import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { Op } from "sequelize";
import { Product, Category, Brand, ProductImage } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { toggleProductStatusAction, deleteProductAction } from "@/actions/admin/catalog";
import { PageHeader, AdminEmpty, AdminPagination, TableShell } from "@/components/admin/admin-ui";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SafeImage } from "@/components/ui/safe-image";
import { Select } from "@/components/ui/select";
import { cn, formatNumber, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Produk" };
export const dynamic = "force-dynamic";

const PER_PAGE = 15;

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  await requireAdmin("products.view");
  const { q, status, page: pageRaw } = await searchParams;
  const page = Math.max(1, Number(pageRaw) || 1);

  const where: Record<string, unknown> = {};
  if (q) {
    where[Op.or as unknown as string] = [
      { name: { [Op.like]: `%${q}%` } },
      { sku: { [Op.like]: `%${q}%` } },
    ];
  }
  if (status && ["draft", "active", "archived"].includes(status)) where.status = status;

  const { rows, count } = await Product.findAndCountAll({
    where,
    include: [
      { model: Category, as: "category", attributes: ["id", "name"] },
      { model: Brand, as: "brand", attributes: ["id", "name"] },
      { model: ProductImage, as: "images", separate: true, order: [["sort_order", "ASC"]], limit: 1 },
    ],
    order: [["created_at", "DESC"]],
    limit: PER_PAGE,
    offset: (page - 1) * PER_PAGE,
    distinct: true,
  });

  const totalPages = Math.ceil(count / PER_PAGE);

  return (
    <div>
      <PageHeader
        title="Produk"
        description={`${formatNumber(count)} produk terdaftar. Kelola katalog, harga, dan publikasi.`}
        actions={<Link href="/admin/products/new" className={cn(buttonVariants({ size: "sm" }))}><Plus className="size-3.5" /> Produk Baru</Link>}
      />

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input name="q" defaultValue={q} placeholder="Cari nama atau SKU…" className="pl-9" />
        </div>
        <Select name="status" defaultValue={status ?? ""} className="w-auto min-w-36">
          <option value="">Semua status</option>
          <option value="active">Aktif</option>
          <option value="draft">Draft</option>
          <option value="archived">Arsip</option>
        </Select>
        <button type="submit" className={cn(buttonVariants({ variant: "soft", size: "sm" }))}>Cari</button>
        {(q || status) && <Link href="/admin/products" className="text-xs text-muted underline">Reset</Link>}
      </form>

      {rows.length ? (
        <>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Produk</th>
                <th className="px-4 py-3 font-semibold">Kategori</th>
                <th className="px-4 py-3 font-semibold">Harga</th>
                <th className="px-4 py-3 font-semibold">Stok</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((product) => (
                <tr key={product.id} className="hover:bg-sand/20">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="relative size-11 shrink-0 overflow-hidden bg-sand">
                        {product.images?.[0]?.url ? (
                          <SafeImage src={product.images[0].url} alt={product.name} fill sizes="44px" className="object-cover" />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <Link href={`/admin/products/${product.id}`} className="line-clamp-1 text-xs font-semibold hover:text-gold-dark">{product.name}</Link>
                        <p className="font-mono text-[0.6rem] text-muted">{product.sku}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{product.category?.name ?? "-"}</td>
                  <td className="px-4 py-3 text-xs">
                    <p className="font-semibold">{formatRupiah(product.effectivePrice)}</p>
                    {product.sale_price != null && <p className="text-[0.6rem] text-muted line-through">{formatRupiah(product.price)}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span className={cn(product.stock <= 0 ? "text-danger" : product.stock <= 10 ? "text-amber-700" : "")}>{product.stock} pcs</span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={product.status === "active" ? "success" : product.status === "draft" ? "warning" : "default"}>
                      {product.status === "active" ? "Aktif" : product.status === "draft" ? "Draft" : "Arsip"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/admin/products/${product.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 px-2.5 text-[0.6rem]")}>Edit</Link>
                      <AdminActionButton action={toggleProductStatusAction.bind(null, product.id)} label={product.status === "active" ? "Nonaktifkan" : "Aktifkan"} variant="soft" size="sm" className="h-8 px-2.5 text-[0.6rem]" />
                      <AdminActionButton
                        action={deleteProductAction.bind(null, product.id)}
                        label="Hapus"
                        variant="danger"
                        size="sm"
                        className="h-8 px-2.5 text-[0.6rem]"
                        confirmMessage={`Hapus produk "${product.name}"? Jika memiliki riwayat pesanan, produk akan diarsipkan.`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <AdminPagination page={page} totalPages={totalPages} basePath="/admin/products" params={{ q, status }} />
        </>
      ) : (
        <AdminEmpty
          title="Tidak ada produk"
          description={q || status ? "Coba ubah kata kunci atau filter." : "Mulai dengan menambahkan produk pertama."}
          action={<Link href="/admin/products/new" className={cn(buttonVariants({ size: "sm" }))}>Tambah Produk</Link>}
        />
      )}
    </div>
  );
}
