import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthShell } from "@/components/store/auth-shell";
import { RegisterForm } from "@/components/store/register-form";

export const metadata: Metadata = { title: "Daftar" };

export default async function RegisterPage() {
  const user = await getCurrentUser();
  if (user) redirect("/account");

  return (
    <AuthShell
      title="Buat akun ZMSTORE"
      subtitle="Nikmati checkout lebih cepat, riwayat pesanan, dan akses wishlist di semua perangkat."
      image="https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85"
      footer={<>Sudah punya akun? <Link href="/login" className="font-semibold text-ink underline">Masuk</Link></>}
    >
      <RegisterForm />
    </AuthShell>
  );
}
