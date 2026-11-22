"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Heart, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { toggleWishlistAction } from "@/actions/cart";
import { cn } from "@/lib/utils";

export function WishlistButton({ productId, initial, loggedIn, withLabel = false }: { productId: number; initial: boolean; loggedIn: boolean; withLabel?: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function toggle() {
    if (!loggedIn) {
      router.push("/login?redirect=/wishlist");
      return;
    }
    startTransition(async () => {
      const result = await toggleWishlistAction(productId);
      if (result?.ok) {
        toast.success(result.message ?? "Wishlist diperbarui.");
        router.refresh();
      } else {
        toast.error(result?.message ?? "Gagal memperbarui wishlist.");
      }
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      className={cn(
        "flex items-center justify-center gap-2 border border-ink/15 text-xs font-semibold uppercase tracking-[0.12em] transition-colors hover:border-ink",
        withLabel ? "h-12 px-5" : "size-12",
      )}
      aria-label={initial ? "Hapus dari wishlist" : "Tambah ke wishlist"}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Heart className={cn("size-4", initial && "fill-danger text-danger")} />}
      {withLabel && (initial ? "Tersimpan" : "Wishlist")}
    </button>
  );
}
