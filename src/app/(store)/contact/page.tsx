import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getStoreSettings } from "@/lib/settings";
import { buildWhatsAppLink } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Hubungi Kami",
  description: "Hubungi tim ZMSTORE untuk pertanyaan produk, pesanan, dan pengiriman.",
};

export default async function ContactPage() {
  const settings = await getStoreSettings();

  return (
    <div className="container-page py-12">
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Bantuan</p>
        <h1 className="mt-2 font-display text-4xl">Hubungi Kami</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Tim layanan pelanggan kami siap membantu pertanyaan seputar produk, pesanan, pembayaran,
          dan pengiriman. Kami membalas pada hari kerja.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <a
            href={`mailto:${settings.store_email}`}
            className="flex items-start gap-4 border border-ink/10 bg-white p-5 transition-colors hover:border-ink/30"
          >
            <Mail className="mt-0.5 size-5 text-gold-dark" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Email</span>
              <span className="mt-1 block text-sm">{settings.store_email}</span>
            </span>
          </a>
          <a
            href={buildWhatsAppLink(settings.store_phone, "Halo ZMSTORE, saya ingin bertanya.")}
            target="_blank"
            rel="noreferrer"
            className="flex items-start gap-4 border border-ink/10 bg-white p-5 transition-colors hover:border-ink/30"
          >
            <MessageCircle className="mt-0.5 size-5 text-gold-dark" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">WhatsApp</span>
              <span className="mt-1 block text-sm">{settings.store_phone}</span>
            </span>
          </a>
          <div className="flex items-start gap-4 border border-ink/10 bg-white p-5">
            <Phone className="mt-0.5 size-5 text-gold-dark" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Telepon</span>
              <span className="mt-1 block text-sm">{settings.store_phone}</span>
            </span>
          </div>
          <div className="flex items-start gap-4 border border-ink/10 bg-white p-5">
            <MapPin className="mt-0.5 size-5 text-gold-dark" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Butik</span>
              <span className="mt-1 block text-sm leading-relaxed">{settings.store_address}</span>
            </span>
          </div>
          <div className="flex items-start gap-4 border border-ink/10 bg-white p-5">
            <Clock className="mt-0.5 size-5 text-gold-dark" />
            <span>
              <span className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Jam Operasional</span>
              <span className="mt-1 block text-sm leading-relaxed">
                Senin–Jumat 09.00–18.00 WIB
                <br />
                Sabtu 10.00–16.00 WIB
              </span>
            </span>
          </div>
        </div>

        <div className="border border-ink/10 bg-sand/40 p-6 sm:p-8">
          <h2 className="font-display text-2xl">Sebelum menghubungi kami</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Banyak pertanyaan sudah terjawab di halaman bantuan. Cek terlebih dahulu untuk
            mendapatkan jawaban lebih cepat.
          </p>
          <ul className="mt-5 space-y-3 text-sm">
            <li>
              <Link href="/faq" className="text-gold-dark underline underline-offset-2">
                Pertanyaan yang sering diajukan
              </Link>
            </li>
            <li>
              <Link href="/shipping" className="text-gold-dark underline underline-offset-2">
                Pengiriman &amp; retur
              </Link>
            </li>
            <li>
              <Link href="/account/orders" className="text-gold-dark underline underline-offset-2">
                Lacak status pesanan
              </Link>
            </li>
          </ul>
          <Link href="/shop" className={cn(buttonVariants({ variant: "outline" }), "mt-8")}>
            Lanjut Belanja
          </Link>
        </div>
      </div>
    </div>
  );
}
