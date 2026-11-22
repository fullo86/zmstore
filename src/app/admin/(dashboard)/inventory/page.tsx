import type { Metadata } from "next";
import Link from "next/link";
import { Search, Boxes, ArrowDownLeft, ArrowUpRight, SlidersHorizontal } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getInventoryOverview, getInventoryTransactions } from "@/services/inventory.service";
import { PageHeader, StatCard, TableShell } from "@/components/admin/admin-ui";
import { StockAdjustForm } from "@/components/admin/order-forms";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, formatDateTime, formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Inventori" };
export const dynamic = "force-dynamic";

export default async function AdminInventoryPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin("inventory.manage");
  const { q } = await searchParams;

  const [products, transactions] = await Promise.all([
    getInventoryOverview(q),
    getInventoryTransactions(25),
  ]);

  const totalStock = products.reduce((sum, product) => sum + product.stock, 0);
  const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 10).length;
  const outOfStock = products.filter((product) => product.stock <= 0).length;

  return (
    <div>
      <PageHeader title="Inventori" description="Pantau stok, lakukan penyesuaian, dan telusuri riwayat pergerakan stok." />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Stok" value={formatNumber(totalStock)} hint="Seluruh SKU" icon={Boxes} />
        <StatCard label="Stok Menipis" value={formatNumber(lowStock)} hint="≤ 10 pcs" icon={SlidersHorizontal} tone="warning" />
        <StatCard label="Stok Habis" value={formatNumber(outOfStock)} icon={ArrowDownLeft} tone="danger" />
        <StatCard label="Transaksi Tercatat" value={formatNumber(transactions.length)} icon={ArrowUpRight} tone="gold" />
      </div>

      <form method="get" className="my-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input name="q" defaultValue={q} placeholder="Cari nama atau SKU…" className="pl-9" />
        </div>
        <button type="submit" className={cn(buttonVariants({ variant: "soft", size: "sm" }))}>Cari</button>
        {q && <Link href="/admin/inventory" className="text-xs text-muted underline">Reset</Link>}
      </form>

      <div className="space-y-3">
        {products.map((product) => (
          <details key={product.id} className="border border-ink/10 bg-white">
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
              <div className="flex items-center gap-3">
                <Badge variant={product.stock <= 0 ? "danger" : product.stock <= 10 ? "warning" : "success"}>{product.stock} pcs</Badge>
                <div>
                  <p className="text-sm font-medium">{product.name}</p>
                  <p className="font-mono text-[0.6rem] text-muted">{product.sku} · {product.variants?.length ?? 0} varian</p>
                </div>
              </div>
              <span className="text-[0.62rem] uppercase tracking-[0.1em] text-gold-dark">Sesuaikan stok</span>
            </summary>
            <div className="border-t border-ink/10 p-4">
              {product.variants && product.variants.length > 0 && (
                <div className="mb-4 overflow-x-auto">
                  <table className="w-full min-w-[28rem] text-left text-xs">
                    <thead className="border-b border-ink/10 text-[0.58rem] uppercase tracking-[0.1em] text-muted">
                      <tr><th className="py-2 font-semibold">Varian</th><th className="py-2 font-semibold">SKU</th><th className="py-2 font-semibold">Stok</th></tr>
                    </thead>
                    <tbody className="divide-y divide-ink/5">
                      {product.variants.map((variant) => (
                        <tr key={variant.id}>
                          <td className="py-2">{variant.label ?? "-"}</td>
                          <td className="py-2 font-mono text-[0.62rem] text-muted">{variant.sku}</td>
                          <td className="py-2"><span className={variant.stock <= 0 ? "text-danger" : variant.stock <= 10 ? "text-amber-700" : ""}>{variant.stock}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <StockAdjustForm
                productId={product.id}
                variants={(product.variants ?? []).map((variant) => ({ id: variant.id, label: variant.label ?? variant.sku, stock: variant.stock }))}
              />
            </div>
          </details>
        ))}
        {!products.length && <p className="border border-dashed border-ink/15 bg-white/50 px-4 py-10 text-center text-sm text-muted">Tidak ada produk ditemukan.</p>}
      </div>

      <section className="mt-6">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.14em]">Riwayat Pergerakan Stok</h2>
        <TableShell>
          <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Waktu</th>
              <th className="px-4 py-3 font-semibold">Produk</th>
              <th className="px-4 py-3 font-semibold">Tipe</th>
              <th className="px-4 py-3 font-semibold">Perubahan</th>
              <th className="px-4 py-3 font-semibold">Oleh</th>
              <th className="px-4 py-3 font-semibold">Catatan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-sand/20">
                <td className="px-4 py-3 text-[0.65rem] text-muted">{formatDateTime(tx.created_at)}</td>
                <td className="px-4 py-3">
                  <p className="text-xs">{tx.product?.name ?? "-"}</p>
                  <p className="font-mono text-[0.58rem] text-muted">{tx.product?.sku}</p>
                </td>
                <td className="px-4 py-3"><Badge variant={tx.type === "in" ? "success" : tx.type === "out" ? "danger" : "warning"}>{tx.type}</Badge></td>
                <td className="px-4 py-3 text-xs">{tx.stock_before} → <span className="font-semibold">{tx.stock_after}</span></td>
                <td className="px-4 py-3 text-xs text-muted">{tx.user?.name ?? "Sistem"}</td>
                <td className="px-4 py-3 text-[0.65rem] text-muted">{tx.note ?? tx.reference ?? "-"}</td>
              </tr>
            ))}
            {!transactions.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-sm text-muted">Belum ada transaksi stok.</td></tr>}
          </tbody>
        </TableShell>
      </section>
    </div>
  );
}
