"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect({ value }: { value: string }) {
  const router = useRouter();
  const params = useSearchParams();
  return (
    <select
      aria-label="Urutkan produk"
      value={value}
      onChange={(event) => {
        const next = new URLSearchParams(params.toString());
        next.set("sort", event.target.value);
        next.delete("page");
        router.push(`?${next.toString()}`);
      }}
      className="h-10 border border-ink/15 bg-white px-3 text-xs uppercase tracking-[0.08em] outline-none focus:border-ink"
    >
      <option value="newest">Terbaru</option>
      <option value="popular">Terpopuler</option>
      <option value="rating">Rating Tertinggi</option>
      <option value="price-asc">Harga: Rendah ke Tinggi</option>
      <option value="price-desc">Harga: Tinggi ke Rendah</option>
      <option value="name">Nama A–Z</option>
    </select>
  );
}
