import { emailBox, emailParagraph, escapeHtml, formatRupiahEmail, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderUrls } from "../order-helpers";

export function refundProcessedEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Refund pesanan ${order.orderNumber} diproses — ${brand.name}`;
  const amount = order.refundAmount ?? order.grandTotal;

  const html = renderEmail({
    brand,
    preheader: `Refund untuk pesanan ${order.orderNumber} telah diproses.`,
    title: "Refund Telah Diproses",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Refund untuk pesanan <strong>${escapeHtml(order.orderNumber)}</strong> telah kami proses.`),
      emailBox(
        [
          `<strong>Nominal refund:</strong> ${escapeHtml(formatRupiahEmail(amount))}`,
          order.refundReason ? `<br /><strong>Alasan:</strong> ${escapeHtml(order.refundReason)}` : "",
          "<br />Dana akan dikembalikan ke metode pembayaran asal sesuai kebijakan penyedia pembayaran (biasanya 1–7 hari kerja).",
        ].filter(Boolean).join(""),
        "warning",
      ),
      emailParagraph("Jika dana belum diterima setelah 7 hari kerja, hubungi kami dengan menyertakan nomor pesanan."),
    ].join(""),
    cta: { label: "Lihat Pesanan", url: urls.detail },
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Refund untuk pesanan ${order.orderNumber} telah kami proses.`,
    `Nominal refund: ${formatRupiahEmail(amount)}`,
    order.refundReason ? `Alasan: ${order.refundReason}` : "",
    "Dana dikembalikan ke metode pembayaran asal dalam 1–7 hari kerja.",
    "",
    `Lihat pesanan: ${urls.detail}`,
    "",
    brand.name,
  ].filter((line) => line !== "").join("\n");

  return { subject, html, text };
}
