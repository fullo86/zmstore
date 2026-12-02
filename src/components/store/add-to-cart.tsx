"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { addToCartAction } from "@/actions/cart";
import { Button } from "@/components/ui/button";
import { cn, formatRupiah } from "@/lib/utils";

export interface ClientVariant {
  id: number;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  price: number | null;
  stock: number;
  label: string;
}

export function AddToCartForm({
  productId,
  basePrice,
  variants,
  loggedIn,
}: {
  productId: number;
  basePrice: number;
  variants: ClientVariant[];
  loggedIn: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, startTransition] = useTransition();
  const [color, setColor] = useState<string | null>(variants.find((v) => v.stock > 0)?.color ?? variants[0]?.color ?? null);
  const [size, setSize] = useState<string | null>(variants.find((v) => v.stock > 0)?.size ?? variants[0]?.size ?? null);
  const [quantity, setQuantity] = useState(1);

  const colors = useMemo(() => {
    const map = new Map<string, string | null>();
    for (const variant of variants) if (variant.color) map.set(variant.color, variant.color_hex);
    return [...map.entries()].map(([name, hex]) => ({ name, hex }));
  }, [variants]);

  const sizes = useMemo(() => {
    const available = new Set(variants.filter((v) => !color || v.color === color).map((v) => v.size).filter(Boolean) as string[]);
    return [...available];
  }, [variants, color]);

  const selected = variants.find((v) => (v.color ?? null) === color && (v.size ?? null) === size) ?? (variants.length === 1 ? variants[0] : undefined);
  const activeVariant = variants.length ? selected : undefined;
  const stock = variants.length ? activeVariant?.stock ?? 0 : 0;
  const price = activeVariant?.price ?? basePrice;
  const maxQty = Math.min(stock, 20);
  const canAdd = variants.length ? Boolean(activeVariant) && stock > 0 : true;

  function changeColor(nextColor: string) {
    setColor(nextColor);
    const match = variants.find((v) => v.color === nextColor && v.size === size && v.stock > 0);
    if (!match) {
      const fallback = variants.find((v) => v.color === nextColor && v.stock > 0);
      if (fallback) setSize(fallback.size);
    }
    setQuantity(1);
  }

  function submit() {
    if (!loggedIn) {
      router.push("/login?redirect=" + encodeURIComponent(pathname));
      return;
    }
    startTransition(async () => {
      const result = await addToCartAction({
        productId,
        variantId: activeVariant?.id ?? null,
        quantity,
      });
      if (result?.ok) {
        toast.success(result.message ?? "Ditambahkan ke keranjang.", {
          action: { label: "Lihat Keranjang", onClick: () => router.push("/cart") },
        });
        router.refresh();
      } else {
        toast.error(result?.message ?? "Gagal menambahkan ke keranjang.");
      }
    });
  }

  return (
    <div className="mt-7 space-y-6">
      <p className="text-2xl font-semibold">{formatRupiah(price)}</p>

      {colors.length > 0 && (
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em]">Warna</p>
            <p className="text-xs text-muted">{color ?? "Pilih warna"}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {colors.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => changeColor(item.name)}
                className={cn("flex items-center gap-2 border px-3 py-2 text-xs transition-colors", color === item.name ? "border-ink" : "border-ink/15 hover:border-ink/50")}
                aria-pressed={color === item.name}
              >
                <span className="size-4 rounded-full border border-ink/15" style={{ backgroundColor: item.hex ?? "#ddd" }} />
                {item.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {sizes.length > 0 && (
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em]">Ukuran</p>
            <p className="text-xs text-muted">{size ?? "Pilih ukuran"}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map((item) => {
              const variant = variants.find((v) => v.size === item && v.color === color);
              const disabled = !variant || variant.stock <= 0;
              return (
                <button
                  key={item}
                  type="button"
                  disabled={disabled}
                  onClick={() => { setSize(item); setQuantity(1); }}
                  className={cn(
                    "flex h-10 min-w-12 items-center justify-center border px-3 text-xs transition-colors",
                    size === item ? "border-ink bg-ink text-cream" : "border-ink/15 hover:border-ink",
                    disabled && "cursor-not-allowed opacity-35 line-through",
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center border border-ink/15">
          <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="flex size-11 items-center justify-center hover:bg-sand" aria-label="Kurangi jumlah" disabled={quantity <= 1}>
            <Minus className="size-3.5" />
          </button>
          <span className="w-10 text-center text-sm" aria-live="polite">{quantity}</span>
          <button type="button" onClick={() => setQuantity((q) => Math.min(maxQty || 1, q + 1))} className="flex size-11 items-center justify-center hover:bg-sand" aria-label="Tambah jumlah" disabled={quantity >= maxQty}>
            <Plus className="size-3.5" />
          </button>
        </div>

        <Button onClick={submit} disabled={!canAdd || pending} size="lg" className="min-w-52 flex-1">
          {pending ? <Loader2 className="animate-spin" /> : canAdd ? <ShoppingBag /> : <Check />}
          {pending ? "Menambahkan…" : canAdd ? "Tambah ke Keranjang" : "Stok Habis"}
        </Button>
      </div>

      <div className="flex items-center justify-between border-t border-ink/10 pt-4 text-xs text-muted">
        <span>{stock > 0 ? `Stok tersedia: ${stock}` : "Stok habis"}</span>
        <Link href="/cart" className="uppercase tracking-[0.12em] hover:text-ink">Lihat keranjang</Link>
      </div>
    </div>
  );
}
