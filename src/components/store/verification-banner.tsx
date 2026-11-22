"use client";

import { useActionState } from "react";
import { MailWarning } from "lucide-react";
import { resendVerificationAction } from "@/actions/verification";
import { initialActionState } from "@/actions/types";

export function VerificationBanner({ email }: { email: string }) {
  const [state, action, pending] = useActionState(resendVerificationAction, initialActionState);

  return (
    <div className="mb-6 border border-amber-600/30 bg-amber-50 px-4 py-4 text-sm text-amber-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <MailWarning className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-semibold">Email kamu belum diverifikasi</p>
            <p className="mt-1 text-[0.8rem] leading-relaxed">
              Kami sudah mengirim tautan verifikasi ke <span className="font-medium">{email}</span>.
              Verifikasi diperlukan sebelum checkout. Periksa juga folder spam.
            </p>
            {state?.message && (
              <p className={state.ok ? "mt-2 text-[0.78rem] text-success" : "mt-2 text-[0.78rem] text-danger"}>
                {state.message}
              </p>
            )}
          </div>
        </div>
        <form action={action} className="shrink-0">
          <button
            type="submit"
            disabled={pending}
            className="border border-amber-700/40 bg-white px-3 py-2 text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-amber-900 transition-colors hover:border-amber-700 disabled:opacity-60"
          >
            {pending ? "Mengirim…" : "Kirim ulang verifikasi"}
          </button>
        </form>
      </div>
    </div>
  );
}
