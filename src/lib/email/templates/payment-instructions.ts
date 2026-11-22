import { emailBox, emailParagraph, escapeHtml, formatDateEmail, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import {
  hasPaymentInstructions,
  orderUrls,
  paymentInstructionsHtml,
  paymentInstructionsPlainText,
} from "../order-helpers";

export function paymentInstructionsEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Instruksi pembayaran ${order.orderNumber} — ${brand.name}`;

  const body = hasPaymentInstructions(order)
    ? `<strong>Instruksi pembayaran</strong><br />${paymentInstructionsHtml(order)}`
    : "Buka halaman pesanan untuk memilih metode pembayaran dan melihat instruksinya.";

  const html = renderEmail({
    brand,
    preheader: `Instruksi pembayaran untuk pesanan ${order.orderNumber}.`,
    title: "Instruksi Pembayaran",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Berikut instruksi pembayaran untuk pesanan <strong>${escapeHtml(order.orderNumber)}</strong>.`),
      emailBox(body, "warning"),
      order.paymentExpiresAt
        ? emailParagraph(`Selesaikan pembayaran sebelum <strong>${escapeHtml(formatDateEmail(order.paymentExpiresAt))}</strong> agar pesanan tidak kedaluwarsa.`)
        : "",
    ].join(""),
    cta: { label: "Lihat Pembayaran", url: urls.payment },
    footerNote: "Jangan bagikan kode pembayaran kepada siapa pun.",
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Instruksi pembayaran pesanan ${order.orderNumber}:`,
    "",
    paymentInstructionsPlainText(order),
    "",
    order.paymentExpiresAt ? `Batas pembayaran: ${formatDateEmail(order.paymentExpiresAt)}` : "",
    "",
    `Lihat pembayaran: ${urls.payment}`,
    "",
    brand.name,
  ].filter((line) => line !== "").join("\n");

  return { subject, html, text };
}
