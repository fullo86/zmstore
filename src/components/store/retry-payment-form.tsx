"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CreditCard } from "lucide-react";
import { retryPaymentAction } from "@/actions/payment";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert } from "@/components/ui/form-alert";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

export function RetryPaymentForm({
  orderNumber,
  methods,
}: {
  orderNumber: string;
  methods: { id: string; label: string; group: string }[];
}) {
  const router = useRouter();
  const [state, action] = useActionState(retryPaymentAction, initialActionState);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  const groups = [...new Set(methods.map((method) => method.group))];

  return (
    <form action={action} className="border border-ink/10 bg-white p-6">
      <input type="hidden" name="order_number" value={orderNumber} />
      <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em]"><CreditCard className="size-4 text-gold-dark" /> Buat Instruksi Pembayaran</p>
      <FormAlert message={state?.message} className="mt-4" />
      <div className="mt-4">
        <Label htmlFor="method_id">Metode pembayaran</Label>
        <Select id="method_id" name="method_id" required className="mt-1.5">
          {groups.map((group) => (
            <optgroup key={group} label={group}>
              {methods.filter((method) => method.group === group).map((method) => (
                <option key={method.id} value={method.id}>{method.label}</option>
              ))}
            </optgroup>
          ))}
        </Select>
      </div>
      <SubmitButton className="mt-5 w-full" pendingText="Membuat transaksi…">Bayar Sekarang</SubmitButton>
      <p className="mt-3 text-[0.65rem] leading-relaxed text-muted">Transaksi dibuat melalui Midtrans Core API. Nominal dan status diverifikasi ulang di server.</p>
    </form>
  );
}
