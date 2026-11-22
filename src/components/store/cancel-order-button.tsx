"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cancelOrderAction } from "@/actions/account";
import { Button } from "@/components/ui/button";

export function CancelOrderButton({ orderNumber }: { orderNumber: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Batalkan pesanan ini? Stok akan dikembalikan.")) return;
        startTransition(async () => {
          const result = await cancelOrderAction(orderNumber);
          if (result?.ok) { toast.success(result.message); router.refresh(); }
          else toast.error(result?.message ?? "Gagal membatalkan pesanan.");
        });
      }}
    >
      {pending ? "Membatalkan…" : "Batalkan Pesanan"}
    </Button>
  );
}
