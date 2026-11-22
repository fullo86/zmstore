"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { removeCartItemAction, updateCartQuantityAction } from "@/actions/cart";
import { cn } from "@/lib/utils";

export function CartLineControls({ productId, variantId, quantity, maxQty }: { productId: number; variantId: number | null; quantity: number; maxQty: number }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function update(next: number) {
    startTransition(async () => {
      const result = await updateCartQuantityAction(productId, variantId, next);
      if (!result?.ok) toast.error(result?.message ?? "Gagal memperbarui keranjang.");
      else router.refresh();
    });
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex h-9 items-center border border-ink/15">
        <button type="button" disabled={pending || quantity <= 1} onClick={() => update(quantity - 1)} className="flex size-8 items-center justify-center hover:bg-sand disabled:opacity-40" aria-label="Kurangi jumlah">
          <Minus className="size-3" />
        </button>
        <span className={cn("w-8 text-center text-xs", pending && "opacity-50")}>{quantity}</span>
        <button type="button" disabled={pending || quantity >= maxQty} onClick={() => update(quantity + 1)} className="flex size-8 items-center justify-center hover:bg-sand disabled:opacity-40" aria-label="Tambah jumlah">
          {pending ? <Loader2 className="size-3 animate-spin" /> : <Plus className="size-3" />}
        </button>
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          startTransition(async () => {
            const result = await removeCartItemAction(productId, variantId);
            if (result?.ok) { toast.success("Item dihapus dari keranjang."); router.refresh(); }
            else toast.error(result?.message ?? "Gagal menghapus item.");
          });
        }}
        className="text-muted transition-colors hover:text-danger"
        aria-label="Hapus item"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
