import { emailParagraph, renderEmail, escapeHtml } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, VerificationEmailData } from "../types";

export function verificationEmail(data: VerificationEmailData, brand: EmailBrand): EmailTemplate {
  const subject = `Verifikasi email kamu — ${brand.name}`;
  const html = renderEmail({
    brand,
    preheader: "Konfirmasi alamat email untuk mengaktifkan verifikasi akun.",
    title: "Verifikasi Email",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(data.name)},`),
      emailParagraph("Terima kasih sudah mendaftar. Klik tombol di bawah untuk memverifikasi alamat email kamu."),
      emailParagraph(`Tautan ini berlaku selama <strong>${data.expiresHours} jam</strong> dan hanya dapat digunakan satu kali.`),
      emailParagraph("Jika kamu tidak merasa membuat akun, abaikan email ini."),
    ].join(""),
    cta: { label: "Verifikasi Email", url: data.verifyUrl },
    footerNote: "Tombol tidak berfungsi? Salin tautan berikut ke browser:",
  });

  const text = [
    `Halo ${data.name},`,
    "",
    "Terima kasih sudah mendaftar. Buka tautan berikut untuk memverifikasi email kamu:",
    data.verifyUrl,
    "",
    `Tautan berlaku ${data.expiresHours} jam dan hanya dapat digunakan satu kali.`,
    "Jika kamu tidak merasa membuat akun, abaikan email ini.",
    "",
    brand.name,
  ].join("\n");

  return { subject, html, text };
}
