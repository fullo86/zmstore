import Link from "next/link";
import { Camera, Globe2, Mail, MapPin, Phone } from "lucide-react";
import { NewsletterForm } from "@/components/store/newsletter-form";
import { getStoreSettings } from "@/lib/settings";

export async function SiteFooter() {
  const settings = await getStoreSettings();
  return (
    <footer className="mt-24 border-t border-ink/10 bg-ink text-cream">
      <div className="container-page">
        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link href="/" className="font-display text-3xl tracking-[0.18em]">ZMSTORE</Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-cream/65">{settings.store_description}</p>
            <div className="mt-6 flex gap-3">
              <a href={settings.instagram_url} target="_blank" rel="noreferrer" className="flex size-9 items-center justify-center border border-cream/20 transition-colors hover:border-gold hover:text-gold" aria-label="Instagram"><Camera className="size-4" /></a>
              <a href={settings.facebook_url} target="_blank" rel="noreferrer" className="flex size-9 items-center justify-center border border-cream/20 transition-colors hover:border-gold hover:text-gold" aria-label="Facebook"><Globe2 className="size-4" /></a>
              <a href={`mailto:${settings.store_email}`} className="flex size-9 items-center justify-center border border-cream/20 transition-colors hover:border-gold hover:text-gold" aria-label="Email"><Mail className="size-4" /></a>
            </div>
          </div>

          <div>
            <h3 className="label-overline text-gold">Belanja</h3>
            <ul className="mt-5 space-y-3 text-sm text-cream/70">
              <li><Link href="/shop" className="hover:text-cream">Semua Produk</Link></li>
              <li><Link href="/shop?sale=1" className="hover:text-cream">Sale</Link></li>
              <li><Link href="/category/women" className="hover:text-cream">Women</Link></li>
              <li><Link href="/category/men" className="hover:text-cream">Men</Link></li>
              <li><Link href="/category/accessories" className="hover:text-cream">Accessories</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="label-overline text-gold">Bantuan</h3>
            <ul className="mt-5 space-y-3 text-sm text-cream/70">
              <li><Link href="/contact" className="hover:text-cream">Hubungi Kami</Link></li>
              <li><Link href="/shipping" className="hover:text-cream">Pengiriman & Retur</Link></li>
              <li><Link href="/account/orders" className="hover:text-cream">Lacak Pesanan</Link></li>
              <li><Link href="/faq" className="hover:text-cream">FAQ</Link></li>
              <li><Link href="/privacy" className="hover:text-cream">Kebijakan Privasi</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="label-overline text-gold">Kabar Terbaru</h3>
            <p className="mt-4 text-sm text-cream/65">Dapatkan akses awal ke koleksi baru dan penawaran khusus.</p>
            <div className="mt-4 [&_input]:border-cream/25 [&_input]:text-cream [&_input]:placeholder:text-cream/35 [&_button]:bg-gold [&_button:hover]:bg-cream [&_button:hover]:text-ink">
              <NewsletterForm compact />
            </div>
            <ul className="mt-8 space-y-3 text-sm text-cream/65">
              <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" /> {settings.store_address}</li>
              <li className="flex gap-3"><Phone className="size-4 shrink-0 text-gold" /> {settings.store_phone}</li>
              <li className="flex gap-3"><Mail className="size-4 shrink-0 text-gold" /> {settings.store_email}</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-cream/10 py-6 text-[0.65rem] uppercase tracking-[0.14em] text-cream/45 sm:flex-row">
          <p>© {new Date().getFullYear()} ZMSTORE. Semua hak dilindungi.</p>
          <p>Pembayaran aman bersama Midtrans</p>
        </div>
      </div>
    </footer>
  );
}
