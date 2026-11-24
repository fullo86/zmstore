import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Brand, Product } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { deleteBrandAction } from "@/actions/admin/catalog";
import { PageHeader, TableShell } from "@/components/admin/admin-ui";
import { BrandForm } from "@/components/admin/catalog-forms";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { SafeImage } from "@/components/ui/safe-image";

export const metadata: Metadata = { title: "Brand" };
export const dynamic = "force-dynamic";

export default async function AdminBrandsPage() {
  await requireAdmin("brands.manage");
  const brands = await Brand.findAll({ order: [["name", "ASC"]] });
  const counts = await Product.findAll({
    attributes: ["brand_id", [Product.sequelize!.fn("COUNT", Product.sequelize!.col("id")), "count"]],
    group: ["brand_id"],
    raw: true,
  });
  const countMap = new Map(counts.map((row) => [Number(row.brand_id), Number((row as unknown as { count: number }).count)]));

  return (
    <div>
      <PageHeader title="Brand" description={`${brands.length} brand terdaftar.`} />

      <details className="mb-4 border border-ink/10 bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] [&::-webkit-details-marker]:hidden">
          <Plus className="size-4" /> Tambah Brand
        </summary>
        <div className="border-t border-ink/10 p-5"><BrandForm /></div>
      </details>

      <TableShell>
        <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
          <tr>
            <th className="px-4 py-3 font-semibold">Brand</th>
            <th className="px-4 py-3 font-semibold">Slug</th>
            <th className="px-4 py-3 font-semibold">Produk</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/5">
          {brands.map((brand) => (
            <tr key={brand.id} className="align-top hover:bg-sand/20">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="relative size-9 shrink-0 overflow-hidden bg-sand">
                    {brand.logo ? <SafeImage src={brand.logo} alt={brand.name} fill sizes="36px" className="object-contain p-1" /> : null}
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{brand.name}</p>
                    {brand.description && <p className="line-clamp-1 text-[0.6rem] text-muted">{brand.description}</p>}
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 font-mono text-[0.65rem] text-muted">{brand.slug}</td>
              <td className="px-4 py-3 text-xs">{countMap.get(brand.id) ?? 0}</td>
              <td className="px-4 py-3"><Badge variant={brand.is_active ? "success" : "default"}>{brand.is_active ? "Aktif" : "Nonaktif"}</Badge></td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1.5">
                  <details className="relative">
                    <summary className="flex h-8 cursor-pointer list-none items-center border border-ink/15 px-2.5 text-[0.6rem] uppercase tracking-[0.1em] hover:border-ink [&::-webkit-details-marker]:hidden">Edit</summary>
                    <div className="absolute right-0 z-20 mt-2 w-80 border border-ink/10 bg-cream p-4 shadow-xl">
                      <BrandForm
                        brand={{
                          id: brand.id,
                          name: brand.name,
                          slug: brand.slug,
                          logo: brand.logo,
                          description: brand.description,
                          is_active: brand.is_active,
                        }}
                      />
                    </div>
                  </details>
                  <AdminActionButton
                    action={deleteBrandAction.bind(null, brand.id)}
                    label="Hapus"
                    variant="danger"
                    size="sm"
                    className="h-8 px-2.5 text-[0.6rem]"
                    confirmMessage={`Hapus brand "${brand.name}"? Brand yang masih dipakai produk tidak dapat dihapus.`}
                  />
                </div>
              </td>
            </tr>
          ))}
          {!brands.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-muted">Belum ada brand.</td></tr>}
        </tbody>
      </TableShell>
    </div>
  );
}
