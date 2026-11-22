import { emailParagraph, renderEmail, joinUrl } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, WelcomeEmailData } from "../types";

export function welcomeEmail(data: WelcomeEmailData, brand: EmailBrand): EmailTemplate {
  const subject = `Selamat datang di ${brand.name}`;
  const html = renderEmail({
    brand,
    preheader: "Akun kamu sudah aktif. Yuk mulai belanja.",
    title: `Selamat datang, ${data.name}`,
    bodyHtml: [
      emailParagraph("Email kamu sudah terverifikasi dan akun siap digunakan."),
      emailParagraph("Jelajahi koleksi terbaru, simpan produk favorit ke wishlist, dan nikmati pengiriman ke seluruh Indonesia."),
    ].join(""),
    cta: { label: "Mulai Belanja", url: joinUrl(brand.appUrl, "/shop") },
    footerNote: "Ada pertanyaan? Tim kami siap membantu melalui halaman kontak.",
  });

  const text = [
    `Halo ${data.name},`,
    "",
    "Email kamu sudah terverifikasi dan akun siap digunakan.",
    "Jelajahi koleksi terbaru di:",
    joinUrl(brand.appUrl, "/shop"),
    "",
    brand.name,
  ].join("\n");

  return { subject, html, text };
}
