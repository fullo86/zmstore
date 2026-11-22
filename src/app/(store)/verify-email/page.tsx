import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Clock3, MailWarning } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { verifyEmailToken } from "@/services/verification.service";
import { VerificationBanner } from "@/components/store/verification-banner";

export const metadata: Metadata = { title: "Verifikasi Email" };
export const dynamic = "force-dynamic";

const COPY = {
  success: {
    title: "Email berhasil diverifikasi",
    description: "Akun kamu sudah aktif sepenuhnya. Sekarang kamu bisa checkout dan menerima notifikasi pesanan.",
    tone: "text-success",
    icon: CheckCircle2,
  },
  already: {
    title: "Email sudah terverifikasi",
    description: "Tautan ini sudah pernah digunakan dan email kamu sudah terverifikasi. Tidak ada tindakan lagi yang diperlukan.",
    tone: "text-success",
    icon: CheckCircle2,
  },
  expired: {
    title: "Tautan verifikasi kedaluwarsa",
    description: "Tautan verifikasi berlaku 24 jam. Minta tautan baru melalui tombol di bawah.",
    tone: "text-amber-700",
    icon: Clock3,
  },
  invalid: {
    title: "Tautan verifikasi tidak valid",
    description: "Tautan tidak dikenali atau sudah tidak berlaku. Masuk ke akun lalu minta tautan verifikasi baru.",
    tone: "text-danger",
    icon: AlertCircle,
  },
} as const;

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const result = token ? await verifyEmailToken(token) : { status: "invalid" as const };
  const copy = COPY[result.status];
  const Icon = copy.icon;
  const user = await getCurrentUser();
  const canResend = Boolean(user && !user.emailVerified);

  return (
    <div className="container-page max-w-xl py-16">
      {canResend && user && <VerificationBanner email={user.email} />}

      <div className="border border-ink/10 bg-white p-8 text-center sm:p-10">
        <div className="mx-auto flex size-14 items-center justify-center border border-ink/10 bg-sand/40">
          <Icon className={`size-6 ${copy.tone}`} />
        </div>
        <h1 className="mt-6 font-display text-3xl">{copy.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">{copy.description}</p>

        {result.email && (
          <p className="mt-4 text-xs text-muted">
            Email: <span className="font-medium text-ink">{result.email}</span>
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {result.status === "success" || result.status === "already" ? (
            <>
              <Link href="/account" className="bg-ink px-5 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-cream hover:bg-ink/90">
                Buka Akun
              </Link>
              <Link href="/shop" className="border border-ink/15 px-5 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] hover:border-ink">
                Mulai Belanja
              </Link>
            </>
          ) : (
            <>
              {!user && (
                <Link href="/login?redirect=/account" className="bg-ink px-5 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-cream hover:bg-ink/90">
                  Masuk untuk Kirim Ulang
                </Link>
              )}
              <Link href="/contact" className="border border-ink/15 px-5 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em] hover:border-ink">
                Hubungi Kami
              </Link>
            </>
          )}
        </div>

        {!user && result.status !== "success" && (
          <p className="mt-6 flex items-center justify-center gap-2 text-[0.7rem] text-muted">
            <MailWarning className="size-3.5" /> Masuk ke akun untuk mengirim ulang tautan verifikasi.
          </p>
        )}
      </div>
    </div>
  );
}
