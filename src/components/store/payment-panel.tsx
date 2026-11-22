"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Check, Copy, Clock3, ExternalLink, Loader2, RefreshCw, XCircle, Smartphone } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn, formatRupiah } from "@/lib/utils";

interface PaymentData {
  id: number;
  status: string;
  methodLabel: string | null;
  paymentType: string | null;
  bank: string | null;
  vaNumber: string | null;
  billKey: string | null;
  billerCode: string | null;
  store: string | null;
  paymentCode: string | null;
  qrString: string | null;
  qrUrl: string | null;
  deeplinkUrl: string | null;
  expiryTime: string | null;
  grossAmount: number;
}

export function PaymentPanel({
  orderNumber,
  paymentStatus,
  payment,
  qrDataUrl,
  midtransConfigured,
}: {
  orderNumber: string;
  orderStatus: string;
  paymentStatus: string;
  payment: PaymentData | null;
  qrDataUrl: string | null;
  midtransConfigured: boolean;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(payment?.status ?? paymentStatus);
  const [now, setNow] = useState(() => Date.now());
  const [checking, setChecking] = useState(false);

  const expiry = payment?.expiryTime ? new Date(payment.expiryTime).getTime() : null;
  const remaining = expiry ? Math.max(0, expiry - now) : null;
  const expired = remaining === 0;

  useEffect(() => {
    if (!expiry) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [expiry]);

  useEffect(() => {
    if (status !== "PENDING") return;
    const poll = setInterval(async () => {
      try {
        const response = await fetch(`/api/payments/${orderNumber}/status`, { cache: "no-store" });
        if (!response.ok) return;
        const data = await response.json();
        if (data.payment?.status && data.payment.status !== status) {
          setStatus(data.payment.status);
          if (data.payment.status === "PAID") {
            toast.success("Pembayaran berhasil diterima.");
            router.refresh();
          }
        }
      } catch {
        // polling bersifat best-effort
      }
    }, 12_000);
    return () => clearInterval(poll);
  }, [status, orderNumber, router]);

  async function checkStatus() {
    setChecking(true);
    try {
      const response = await fetch(`/api/payments/${orderNumber}/status`, { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Gagal mengecek status.");
      setStatus(data.payment?.status ?? data.paymentStatus);
      toast.success(`Status terbaru: ${data.payment?.status ?? data.paymentStatus}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengecek status.");
    } finally {
      setChecking(false);
    }
  }

  const timeLabel = useMemo(() => {
    if (remaining == null) return null;
    const total = Math.floor(remaining / 1000);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }, [remaining]);

  function copy(text: string) {
    void navigator.clipboard.writeText(text);
    toast.success("Disalin ke clipboard.");
  }

  if (status === "PAID") {
    return (
      <div className="border border-success/25 bg-success/5 p-8 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success text-white"><Check className="size-7" /></span>
        <h2 className="mt-4 font-display text-3xl">Pembayaran Berhasil</h2>
        <p className="mt-2 text-sm text-ink-soft">Terima kasih! Pesananmu sedang disiapkan oleh tim kami.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/order/${orderNumber}`} className={cn(buttonVariants(), "min-w-40")}>Lihat Pesanan</Link>
          <Link href="/shop" className={cn(buttonVariants({ variant: "outline" }), "min-w-40")}>Lanjut Belanja</Link>
        </div>
      </div>
    );
  }

  if (["FAILED", "EXPIRED", "CANCELLED", "REFUNDED"].includes(status)) {
    return (
      <div className="border border-danger/25 bg-danger/5 p-8 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-danger text-white"><XCircle className="size-7" /></span>
        <h2 className="mt-4 font-display text-3xl">Pembayaran Tidak Berhasil</h2>
        <p className="mt-2 text-sm text-ink-soft">Status: {status}. Pesanan belum dibayar. Kamu dapat membuat instruksi pembayaran baru.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href={`/order/${orderNumber}`} className={cn(buttonVariants({ variant: "outline" }), "min-w-40")}>Lihat Pesanan</Link>
          <Link href={`/payment/${orderNumber}`} className={cn(buttonVariants(), "min-w-40")}>Coba Lagi</Link>
        </div>
      </div>
    );
  }

  if (!payment) {
    return (
      <div className="border border-ink/10 bg-white p-8">
        <h2 className="font-display text-2xl">Instruksi pembayaran belum tersedia</h2>
        <p className="mt-2 text-sm text-muted">
          {midtransConfigured
            ? "Transaksi belum berhasil dibuat. Pilih metode pembayaran di bawah untuk mencoba lagi."
            : "Midtrans belum dikonfigurasi di server. Hubungi admin toko atau isi MIDTRANS_SERVER_KEY untuk mengaktifkan pembayaran otomatis."}
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/order/${orderNumber}`} className={buttonVariants({ variant: "outline" })}>Lihat Pesanan</Link>
          <button onClick={() => void checkStatus()} disabled={checking} className={cn(buttonVariants({ variant: "soft" }))}>
            {checking ? <Loader2 className="animate-spin" /> : <RefreshCw />} Cek Status
          </button>
        </div>
      </div>
    );
  }

  const isQr = payment.paymentType === "qris" || Boolean(payment.qrString || payment.qrUrl);
  const isCstore = payment.paymentType === "cstore";
  const isEchannel = payment.paymentType === "echannel";
  const isEwallet = ["gopay", "shopeepay"].includes(payment.paymentType ?? "");
  const isCard = payment.paymentType === "credit_card";

  return (
    <div className="space-y-5">
      <div className="border border-ink/10 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-6 py-4">
          <div>
            <p className="label-overline text-gold-dark">Pembayaran</p>
            <h2 className="mt-1 font-display text-2xl">{payment.methodLabel ?? "Midtrans"}</h2>
          </div>
          <div className="text-right">
            <Badge variant={status === "PENDING" ? "warning" : status === "PAID" ? "success" : "danger"}>{status === "PENDING" ? "Menunggu Pembayaran" : status}</Badge>
            {timeLabel && <p className={cn("mt-2 flex items-center justify-end gap-1 text-xs", expired ? "text-danger" : "text-muted")}><Clock3 className="size-3.5" /> {expired ? "Kedaluwarsa" : `Sisa waktu ${timeLabel}`}</p>}
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm text-muted">Total yang harus dibayar</p>
          <p className="mt-1 font-display text-4xl">{formatRupiah(payment.grossAmount)}</p>

          {(payment.vaNumber || payment.bank) && (
            <div className="mt-6 border border-ink/10 bg-cream p-5">
              <p className="text-xs uppercase tracking-[0.12em] text-muted">Virtual Account {payment.bank?.toUpperCase()}</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="font-mono text-2xl tracking-wider">{payment.vaNumber}</p>
                {payment.vaNumber && <button onClick={() => copy(payment.vaNumber!)} className="flex size-10 items-center justify-center border border-ink/15 hover:bg-sand" aria-label="Salin nomor VA"><Copy className="size-4" /></button>}
              </div>
            </div>
          )}

          {isEchannel && (
            <div className="mt-6 border border-ink/10 bg-cream p-5">
              <p className="text-xs uppercase tracking-[0.12em] text-muted">Mandiri Bill Payment</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3"><dt className="text-muted">Biller code</dt><dd className="flex items-center gap-2 font-mono text-lg">{payment.billerCode}<button onClick={() => copy(payment.billerCode ?? "")} aria-label="Salin biller code"><Copy className="size-3.5" /></button></dd></div>
                <div className="flex items-center justify-between gap-3"><dt className="text-muted">Bill key</dt><dd className="flex items-center gap-2 font-mono text-lg">{payment.billKey}<button onClick={() => copy(payment.billKey ?? "")} aria-label="Salin bill key"><Copy className="size-3.5" /></button></dd></div>
              </dl>
            </div>
          )}

          {isCstore && (
            <div className="mt-6 border border-ink/10 bg-cream p-5">
              <p className="text-xs uppercase tracking-[0.12em] text-muted">Kode pembayaran {payment.store}</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="font-mono text-3xl tracking-[0.18em]">{payment.paymentCode}</p>
                {payment.paymentCode && <button onClick={() => copy(payment.paymentCode!)} className="flex size-10 items-center justify-center border border-ink/15 hover:bg-sand" aria-label="Salin kode pembayaran"><Copy className="size-4" /></button>}
              </div>
            </div>
          )}

          {isQr && qrDataUrl && (
            <div className="mt-6 flex flex-col items-center border border-ink/10 bg-cream p-6">
              <p className="mb-3 text-xs uppercase tracking-[0.12em] text-muted">Scan QRIS dengan aplikasi bank / e-wallet</p>
              <Image src={qrDataUrl} alt="QRIS pembayaran" width={240} height={240} className="bg-white p-3" unoptimized />
            </div>
          )}

          {isEwallet && payment.deeplinkUrl && (
            <div className="mt-6 border border-ink/10 bg-cream p-5 text-center">
              <Smartphone className="mx-auto size-7 text-gold-dark" />
              <p className="mt-2 text-sm">Lanjutkan pembayaran melalui aplikasi {payment.methodLabel}.</p>
              <a href={payment.deeplinkUrl} className={cn(buttonVariants({ variant: "gold" }), "mt-4")}>Buka Aplikasi <ExternalLink className="size-4" /></a>
            </div>
          )}

          {isCard && payment.deeplinkUrl && (
            <div className="mt-6 border border-ink/10 bg-cream p-5 text-center">
              <p className="text-sm">Selesaikan verifikasi 3D Secure untuk kartu kamu.</p>
              <a href={payment.deeplinkUrl} className={cn(buttonVariants({ variant: "gold" }), "mt-4")}>Buka Halaman Verifikasi <ExternalLink className="size-4" /></a>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button variant="soft" onClick={() => void checkStatus()} disabled={checking}>
              {checking ? <Loader2 className="animate-spin" /> : <RefreshCw />} Cek Status Pembayaran
            </Button>
            <Link href={`/order/${orderNumber}`} className={cn(buttonVariants({ variant: "outline" }))}>Detail Pesanan</Link>
          </div>
          <p className="mt-4 text-[0.68rem] leading-relaxed text-muted">
            Status diperbarui otomatis setiap 12 detik dan melalui notifikasi resmi Midtrans. Simpan halaman ini sampai pembayaran selesai.
          </p>
        </div>
      </div>
    </div>
  );
}
