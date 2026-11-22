import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/store/auth-shell";
import { ForgotPasswordForm } from "@/components/store/forgot-password-form";

export const metadata: Metadata = { title: "Lupa Password" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      title="Lupa password?"
      subtitle="Masukkan email akunmu. Kami akan membuat tautan untuk mengatur ulang password."
      footer={<Link href="/login" className="font-semibold text-ink underline">Kembali ke halaman masuk</Link>}
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
