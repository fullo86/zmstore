"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { resendEmailAction } from "@/actions/admin/email-logs";
import { initialActionState } from "@/actions/types";

export function ResendEmailButton({ id }: { id: number }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(resendEmailAction, initialActionState);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="flex flex-col items-start gap-1">
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={pending}
        className="border border-ink/15 px-2.5 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.1em] hover:border-ink disabled:opacity-50"
      >
        {pending ? "Mengirim…" : "Kirim ulang"}
      </button>
      {state?.message && (
        <span className={state.ok ? "text-[0.58rem] text-success" : "text-[0.58rem] text-danger"}>
          {state.message}
        </span>
      )}
    </form>
  );
}
