import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Category, Product } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { deleteCategoryAction } from "@/actions/admin/catalog";
import { PageHeader, TableShell } from "@/components/admin/admin-ui";
import { CategoryForm } from "@/components/admin/catalog-forms";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Kategori" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireAdmin("categories.manage");
  const categories = await Category.findAll({
    include: [{ model: Category, as: "parent", attributes: ["id", "name"] }],
    order: [["display_order", "ASC"], ["name", "ASC"]],
  });

  const counts = await Product.findAll({
    attributes: ["category_id", [Product.sequelize!.fn("COUNT", Product.sequelize!.col("id")), "count"]],
    group: ["category_id"],
    raw: true,
  });
  const countMap = new Map(counts.map((row) => [Number(row.category_id), Number((row as unknown as { count: number }).count)]));

  const parents = categories.map((category) => ({ id: category.id, name: category.name }));

  return (
    <div>
      <PageHeader title="Kategori" description={`${categories.length} kategori. Susun struktur navigasi katalog toko.`} />

      <details className="mb-4 border border-ink/10 bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] [&::-webkit-details-marker]:hidden">
          <Plus className="size-4" /> Tambah Kategori
        </summary>
        <div className="border-t border-ink/10 p-5">
          <CategoryForm parents={parents} />
        </div>
      </details>

      <TableShell>
        <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
          <tr>
            <th className="px-4 py-3 font-semibold">Nama</th>
            <th className="px-4 py-3 font-semibold">Slug</th>
            <th className="px-4 py-3 font-semibold">Induk</th>
            <th className="px-4 py-3 font-semibold">Produk</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/5">
          {categories.map((category) => (
            <tr key={category.id} className="align-top hover:bg-sand/20">
              <td className="px-4 py-3">
                <p className="text-xs font-semibold">{category.name}</p>
                <p className="text-[0.6rem] text-muted">Urutan {category.display_order}</p>
              </td>
              <td className="px-4 py-3 font-mono text-[0.65rem] text-muted">{category.slug}</td>
              <td className="px-4 py-3 text-xs text-muted">{category.parent?.name ?? "—"}</td>
              <td className="px-4 py-3 text-xs">{countMap.get(category.id) ?? 0}</td>
              <td className="px-4 py-3"><Badge variant={category.is_active ? "success" : "default"}>{category.is_active ? "Aktif" : "Nonaktif"}</Badge></td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1.5">
                  <details className="relative">
                    <summary className="flex h-8 cursor-pointer list-none items-center border border-ink/15 px-2.5 text-[0.6rem] uppercase tracking-[0.1em] hover:border-ink [&::-webkit-details-marker]:hidden">Edit</summary>
                    <div className="absolute right-0 z-20 mt-2 w-80 border border-ink/10 bg-cream p-4 shadow-xl">
                      <CategoryForm
                        parents={parents}
                        category={{
                          id: category.id,
                          name: category.name,
                          slug: category.slug,
                          parent_id: category.parent_id,
                          image: category.image,
                          description: category.description,
                          display_order: category.display_order,
                          is_active: category.is_active,
                        }}
                      />
                    </div>
                  </details>
                  <AdminActionButton
                    action={deleteCategoryAction.bind(null, category.id)}
                    label="Hapus"
                    variant="danger"
                    size="sm"
                    className="h-8 px-2.5 text-[0.6rem]"
                    confirmMessage={`Hapus kategori "${category.name}"? Kategori dengan produk tidak dapat dihapus.`}
                  />
                </div>
              </td>
            </tr>
          ))}
          {!categories.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-muted">Belum ada kategori.</td></tr>}
        </tbody>
      </TableShell>
    </div>
  );
}
