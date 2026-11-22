"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowRight, Check } from "lucide-react";
import { subscribeNewsletterAction } from "@/actions/newsletter";
import { initialActionState } from "@/actions/types";
import { Input } from "@/components/ui/input";

function SubscribeButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group flex h-12 w-12 shrink-0 items-center justify-center bg-ink text-cream transition-colors hover:bg-gold disabled:opacity-60"
      aria-label="Berlangganan newsletter"
    >
      {pending ? <span className="size-4 animate-spin rounded-full border border-cream/40 border-t-cream" /> : <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />}
    </button>
  );
}

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [state, action] = useActionState(subscribeNewsletterAction, initialActionState);

  if (state?.ok) {
    return (
      <p className="flex items-center gap-2 text-sm text-success">
        <Check className="size-4" /> {state.message}
      </p>
    );
  }

  return (
    <div className={compact ? "" : "max-w-md"}>
      <form action={action} className="flex items-center gap-0">
        <Input
          type="email"
          name="email"
          required
          placeholder="Alamat email kamu"
          aria-label="Alamat email"
          className="h-12 border-r-0 bg-transparent"
        />
        <SubscribeButton />
      </form>
      {state?.message && <p className="mt-2 text-xs text-danger">{state.message}</p>}
      {state?.errors?.email && <p className="mt-2 text-xs text-danger">{state.errors.email}</p>}
    </div>
  );
}
