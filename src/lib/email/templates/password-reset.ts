import { emailBox, emailParagraph, renderEmail, escapeHtml } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, PasswordResetEmailData } from "../types";

export function passwordResetEmail(data: PasswordResetEmailData, brand: EmailBrand): EmailTemplate {
  const subject = `Reset password — ${brand.name}`;
  const html = renderEmail({
    brand,
    preheader: "Permintaan reset password untuk akun kamu.",
    title: "Reset Password",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(data.name)},`),
      emailParagraph("Kami menerima permintaan untuk mengatur ulang password akun kamu. Klik tombol di bawah untuk membuat password baru."),
      emailBox(
        `Tautan berlaku selama <strong>${data.expiresMinutes} menit</strong>. Jika kamu tidak meminta reset password, abaikan email ini — password kamu tidak akan berubah.`,
        "warning",
      ),
    ].join(""),
    cta: { label: "Reset Password", url: data.resetUrl },
    footerNote: "Demi keamanan, jangan bagikan tautan ini kepada siapa pun.",
  });

  const text = [
    `Halo ${data.name},`,
    "",
    "Kami menerima permintaan reset password. Buka tautan berikut:",
    data.resetUrl,
    "",
    `Tautan berlaku ${data.expiresMinutes} menit.`,
    "Jika kamu tidak meminta reset password, abaikan email ini.",
    "",
    brand.name,
  ].join("\n");

  return { subject, html, text };
}
