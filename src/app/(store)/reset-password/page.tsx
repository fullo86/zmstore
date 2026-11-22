import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/store/auth-shell";
import { ResetPasswordForm } from "@/components/store/reset-password-form";

export const metadata: Metadata = { title: "Reset Password" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <AuthShell title="Tautan tidak valid" subtitle="Tautan reset password tidak ditemukan atau sudah kedaluwarsa." footer={<Link href="/forgot-password" className="font-semibold text-ink underline">Minta tautan baru</Link>}>
        <p className="text-sm text-muted">Silakan minta tautan reset password baru melalui halaman lupa password.</p>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Atur password baru"
      subtitle="Buat password yang kuat dan unik untuk akun ZMSTORE kamu."
      footer={<Link href="/login" className="font-semibold text-ink underline">Kembali ke halaman masuk</Link>}
    >
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
