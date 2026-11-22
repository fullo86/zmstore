import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { LoginForm } from "@/components/store/login-form";

export const metadata: Metadata = { title: "Masuk Admin" };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getCurrentUser();
  if (user && isStaff(user)) redirect("/admin/dashboard");

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4 py-12">
      <div className="w-full max-w-md border border-cream/10 bg-cream p-8 sm:p-10">
        <Link href="/" className="font-display text-2xl tracking-[0.24em]">ZMSTORE</Link>
        <p className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.24em] text-gold-dark">Admin Panel</p>
        <h1 className="mt-8 font-display text-3xl">Masuk ke dashboard</h1>
        <p className="mt-2 text-sm text-muted">Akses khusus staf ZMSTORE. Aktivitas admin tercatat di log sistem.</p>
        <div className="mt-7">
          <LoginForm redirectTo="/admin/dashboard" />
        </div>
        <div className="mt-6 border border-ink/10 bg-white/60 p-4 text-[0.68rem] leading-relaxed text-muted">
          <p className="font-semibold uppercase tracking-[0.1em] text-ink">Akun demo</p>
          <p className="mt-1">Super Admin: superadmin@zmstore.id / Super123!</p>
          <p>Admin: admin@zmstore.id / Admin123!</p>
          <p>Staff: staff@zmstore.id / Staff123!</p>
        </div>
        <p className="mt-5 text-center text-xs text-muted">
          <Link href="/" className="underline hover:text-ink">Kembali ke toko</Link>
        </p>
      </div>
    </div>
  );
}
