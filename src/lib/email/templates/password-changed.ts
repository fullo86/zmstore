import { emailBox, emailParagraph, formatDateEmail, renderEmail, escapeHtml, joinUrl } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, PasswordChangedEmailData } from "../types";

export function passwordChangedEmail(data: PasswordChangedEmailData, brand: EmailBrand): EmailTemplate {
  const subject = `Password kamu telah diubah — ${brand.name}`;
  const html = renderEmail({
    brand,
    preheader: "Konfirmasi perubahan password akun.",
    title: "Password Berhasil Diubah",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(data.name)},`),
      emailParagraph("Password akun kamu baru saja diubah pada:"),
      emailParagraph(`<strong>${escapeHtml(formatDateEmail(data.changedAt))}</strong>`),
      emailBox(
        `Jika <strong>bukan kamu</strong> yang melakukan perubahan ini, segera hubungi kami dan reset password dari halaman lupa password.`,
        "warning",
      ),
    ].join(""),
    cta: { label: "Masuk ke Akun", url: joinUrl(brand.appUrl, "/login") },
    footerNote: "Email ini dikirim sebagai konfirmasi keamanan akun.",
  });

  const text = [
    `Halo ${data.name},`,
    "",
    `Password akun ${data.email} baru saja diubah pada ${formatDateEmail(data.changedAt)}.`,
    "Jika bukan kamu yang melakukannya, segera hubungi kami dan reset password.",
    "",
    brand.name,
  ].join("\n");

  return { subject, html, text };
}
