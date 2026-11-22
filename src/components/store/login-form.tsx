"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction } from "@/actions/auth";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const [state, action] = useActionState(loginAction, initialActionState);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="redirectTo" value={redirectTo ?? ""} />
      <FormAlert message={state?.message} />
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className="mt-1.5" placeholder="nama@email.com" />
        <FieldError message={state?.errors?.email} />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link href="/forgot-password" className="text-[0.68rem] uppercase tracking-[0.08em] text-gold-dark hover:text-ink">Lupa password?</Link>
        </div>
        <Input id="password" name="password" type="password" autoComplete="current-password" required className="mt-1.5" placeholder="••••••••" />
        <FieldError message={state?.errors?.password} />
      </div>
      <SubmitButton size="lg" className="w-full" pendingText="Masuk…">Masuk</SubmitButton>
    </form>
  );
}
