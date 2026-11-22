"use client";

import { useActionState } from "react";
import { updateProfileAction, changePasswordAction } from "@/actions/account";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileForm({ name, phone, avatar }: { name: string; phone: string | null; avatar: string | null }) {
  const [state, action] = useActionState(updateProfileAction, initialActionState);
  return (
    <form action={action} className="space-y-4">
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div>
        <Label htmlFor="name">Nama lengkap</Label>
        <Input id="name" name="name" defaultValue={name} required className="mt-1.5" />
        <FieldError message={state?.errors?.name} />
      </div>
      <div>
        <Label htmlFor="phone">Nomor telepon</Label>
        <Input id="phone" name="phone" defaultValue={phone ?? ""} className="mt-1.5" />
        <FieldError message={state?.errors?.phone} />
      </div>
      <div>
        <Label htmlFor="avatar">URL avatar (opsional)</Label>
        <Input id="avatar" name="avatar" type="url" defaultValue={avatar ?? ""} className="mt-1.5" placeholder="https://…" />
        <FieldError message={state?.errors?.avatar} />
      </div>
      <SubmitButton size="sm">Simpan Profil</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, initialActionState);
  return (
    <form action={action} className="space-y-4">
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div>
        <Label htmlFor="current_password">Password saat ini</Label>
        <Input id="current_password" name="current_password" type="password" required className="mt-1.5" />
        <FieldError message={state?.errors?.current_password} />
      </div>
      <div>
        <Label htmlFor="new_password">Password baru</Label>
        <Input id="new_password" name="password" type="password" required minLength={8} className="mt-1.5" />
        <FieldError message={state?.errors?.password} />
      </div>
      <div>
        <Label htmlFor="confirm_password">Konfirmasi password baru</Label>
        <Input id="confirm_password" name="confirm_password" type="password" required className="mt-1.5" />
        <FieldError message={state?.errors?.confirm_password} />
      </div>
      <SubmitButton size="sm">Ubah Password</SubmitButton>
    </form>
  );
}
