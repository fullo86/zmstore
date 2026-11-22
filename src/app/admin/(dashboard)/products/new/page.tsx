import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Category, Brand } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/admin-ui";
import { ProductForm } from "@/components/admin/catalog-forms";

export const metadata: Metadata = { title: "Produk Baru" };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  await requireAdmin("products.create");
  const [categories, brands] = await Promise.all([
    Category.findAll({ attributes: ["id", "name"], order: [["name", "ASC"]], raw: true }),
    Brand.findAll({ attributes: ["id", "name"], order: [["name", "ASC"]], raw: true }),
  ]);

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/admin/products" className="mb-4 inline-flex items-center gap-1 text-[0.65rem] uppercase tracking-[0.12em] text-muted hover:text-ink">
        <ChevronLeft className="size-3.5" /> Kembali ke produk
      </Link>
      <PageHeader title="Produk Baru" description="Tambahkan produk ke katalog. Varian dapat ditambahkan setelah produk dibuat." />
      <div className="border border-ink/10 bg-white p-5 sm:p-6">
        <ProductForm categories={categories} brands={brands} redirectOnSuccess="/admin/products" />
      </div>
    </div>
  );
}
