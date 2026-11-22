"use client";

import { useActionState } from "react";
import { registerAction } from "@/actions/auth";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, initialActionState);
  return (
    <form action={action} className="space-y-5">
      <FormAlert message={state?.message} />
      <div>
        <Label htmlFor="name">Nama lengkap</Label>
        <Input id="name" name="name" autoComplete="name" required className="mt-1.5" placeholder="Nama kamu" />
        <FieldError message={state?.errors?.name} />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className="mt-1.5" placeholder="nama@email.com" />
        <FieldError message={state?.errors?.email} />
      </div>
      <div>
        <Label htmlFor="phone">Nomor telepon (opsional)</Label>
        <Input id="phone" name="phone" type="tel" autoComplete="tel" className="mt-1.5" placeholder="08xxxxxxxxxx" />
        <FieldError message={state?.errors?.phone} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} className="mt-1.5" />
          <FieldError message={state?.errors?.password} />
        </div>
        <div>
          <Label htmlFor="confirm_password">Konfirmasi</Label>
          <Input id="confirm_password" name="confirm_password" type="password" autoComplete="new-password" required className="mt-1.5" />
          <FieldError message={state?.errors?.confirm_password} />
        </div>
      </div>
      <p className="text-[0.68rem] leading-relaxed text-muted">Password minimal 8 karakter dan mengandung huruf serta angka.</p>
      <SubmitButton size="lg" className="w-full" pendingText="Membuat akun…">Daftar</SubmitButton>
    </form>
  );
}
