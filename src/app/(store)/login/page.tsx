import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthShell } from "@/components/store/auth-shell";
import { LoginForm } from "@/components/store/login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ redirect?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect(["SUPER_ADMIN", "ADMIN", "STAFF"].includes(user.role) ? "/admin/dashboard" : "/account");
  const { redirect: redirectTo } = await searchParams;

  return (
    <AuthShell
      title="Selamat datang kembali"
      subtitle="Masuk untuk melanjutkan belanja, melihat pesanan, dan menyimpan wishlist."
      footer={<>Belum punya akun? <Link href="/register" className="font-semibold text-ink underline">Daftar sekarang</Link></>}
    >
      <LoginForm redirectTo={redirectTo} />
      <div className="mt-6 border border-ink/10 bg-white/60 p-4 text-[0.68rem] leading-relaxed text-muted">
        <p className="font-semibold uppercase tracking-[0.1em] text-ink">Akun demo</p>
        <p className="mt-1">Customer: customer@zmstore.id / Customer123!</p>
        <p>Admin: admin@zmstore.id / Admin123!</p>
      </div>
    </AuthShell>
  );
}
