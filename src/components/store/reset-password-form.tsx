"use client";

import { useActionState } from "react";
import Link from "next/link";
import { resetPasswordAction } from "@/actions/auth";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, initialActionState);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="token" value={token} />
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      {state?.ok && <Link href="/login" className="block text-sm font-semibold text-gold-dark underline">Masuk dengan password baru</Link>}
      <div>
        <Label htmlFor="password">Password baru</Label>
        <Input id="password" name="password" type="password" required minLength={8} className="mt-1.5" />
        <FieldError message={state?.errors?.password} />
      </div>
      <div>
        <Label htmlFor="confirm_password">Konfirmasi password</Label>
        <Input id="confirm_password" name="confirm_password" type="password" required className="mt-1.5" />
        <FieldError message={state?.errors?.confirm_password} />
      </div>
      <SubmitButton size="lg" className="w-full">Simpan Password</SubmitButton>
    </form>
  );
}
