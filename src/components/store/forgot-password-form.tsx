"use client";

import { useActionState } from "react";
import { forgotPasswordAction } from "@/actions/auth";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ForgotPasswordForm() {
  const [state, action] = useActionState(forgotPasswordAction, initialActionState);
  return (
    <form action={action} className="space-y-5">
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      {state?.resetUrl && (
        <a href={state.resetUrl} className="block break-all border border-gold/30 bg-gold/5 px-4 py-3 text-xs text-gold-dark underline">
          {state.resetUrl}
        </a>
      )}
      <div>
        <Label htmlFor="email">Email akun</Label>
        <Input id="email" name="email" type="email" required className="mt-1.5" placeholder="nama@email.com" />
        <FieldError message={state?.errors?.email} />
      </div>
      <SubmitButton size="lg" className="w-full" pendingText="Mengirim…">Kirim Tautan Reset</SubmitButton>
    </form>
  );
}
