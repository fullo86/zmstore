import type { Metadata } from "next";
import { CatalogView } from "@/components/store/catalog-view";

export const metadata: Metadata = { title: "Semua Produk" };

export default async function ShopPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  return (
    <CatalogView
      params={params}
      basePath="/shop"
      title={params.q ? `Hasil untuk “${Array.isArray(params.q) ? params.q[0] : params.q}”` : "Semua Produk"}
      description="Koleksi lengkap ZMSTORE — potongan modern, material pilihan, dan detail yang dibuat untuk bertahan."
    />
  );
}
