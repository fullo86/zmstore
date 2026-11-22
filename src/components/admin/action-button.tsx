"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";

export interface ActionResult {
  ok: boolean;
  message?: string;
}

/**
 * Tombol generik untuk memanggil server action yang sudah di-bind.
 * Contoh pemakaian dari server component:
 *   <AdminActionButton action={deleteProductAction.bind(null, product.id)} ... />
 */
export function AdminActionButton({
  action,
  label,
  pendingLabel,
  confirmMessage,
  variant = "outline",
  size = "sm",
  successMessage,
  className,
}: {
  action: () => Promise<ActionResult>;
  label: string;
  pendingLabel?: string;
  confirmMessage?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  successMessage?: string;
  className?: string;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  function run() {
    setOpen(false);
    startTransition(async () => {
      const result = await action();
      if (result?.ok) {
        toast.success(result.message || successMessage || "Berhasil.");
        router.refresh();
      } else {
        toast.error(result?.message || "Gagal memproses permintaan.");
      }
    });
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        disabled={pending}
        onClick={() => (confirmMessage ? setOpen(true) : run())}
      >
        {pending ? <Loader2 className="animate-spin" /> : null}
        {pending ? pendingLabel || "Memproses…" : label}
      </Button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 p-4">
          <div className="w-full max-w-sm border border-ink/10 bg-cream p-6">
            <p className="font-display text-xl">Konfirmasi</p>
            <p className="mt-2 text-sm text-muted">{confirmMessage}</p>
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="button" variant={variant === "danger" ? "danger" : "default"} size="sm" onClick={run}>Ya, Lanjutkan</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
