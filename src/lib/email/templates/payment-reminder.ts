import { emailBox, emailParagraph, escapeHtml, formatDateEmail, formatRupiahEmail, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderUrls, paymentInstructionsHtml, paymentInstructionsPlainText } from "../order-helpers";

export function paymentReminderEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Pengingat pembayaran ${order.orderNumber} — ${brand.name}`;

  const html = renderEmail({
    brand,
    preheader: `Batas pembayaran pesanan ${order.orderNumber} hampir berakhir.`,
    title: "Pengingat Pembayaran",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Pesanan <strong>${escapeHtml(order.orderNumber)}</strong> masih menunggu pembayaran.`),
      emailBox(
        [
          order.paymentExpiresAt || order.expiresAt
            ? `<strong>Batas pembayaran:</strong> ${escapeHtml(formatDateEmail(order.paymentExpiresAt ?? order.expiresAt))}<br />`
            : "",
          `<strong>Total:</strong> ${escapeHtml(formatRupiahEmail(order.grandTotal))}`,
          order.vaNumber || order.billKey || order.paymentCode
            ? `<br /><br />${paymentInstructionsHtml(order)}`
            : "",
          "<br /><br />Selesaikan pembayaran agar pesanan tidak dibatalkan otomatis.",
        ].join(""),
        "warning",
      ),
    ].join(""),
    cta: { label: "Bayar Sekarang", url: urls.payment },
    footerNote: "Jika kamu sudah membayar, abaikan email ini — status akan diperbarui otomatis.",
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Pesanan ${order.orderNumber} masih menunggu pembayaran.`,
    order.paymentExpiresAt || order.expiresAt
      ? `Batas pembayaran: ${formatDateEmail(order.paymentExpiresAt ?? order.expiresAt)}`
      : "",
    `Total: ${formatRupiahEmail(order.grandTotal)}`,
    "",
    paymentInstructionsPlainText(order),
    "",
    `Bayar sekarang: ${urls.payment}`,
    "",
    brand.name,
  ].filter((line) => line !== "").join("\n");

  return { subject, html, text };
}
