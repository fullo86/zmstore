import { emailBox, emailParagraph, escapeHtml, formatDateEmail, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderUrls } from "../order-helpers";

export function orderExpiredEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Pesanan ${order.orderNumber} kedaluwarsa — ${brand.name}`;

  const html = renderEmail({
    brand,
    preheader: `Batas pembayaran pesanan ${order.orderNumber} telah berakhir.`,
    title: "Pesanan Kedaluwarsa",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Pesanan <strong>${escapeHtml(order.orderNumber)}</strong> telah kedaluwarsa karena pembayaran tidak diselesaikan dalam batas waktu.`),
      order.expiresAt
        ? emailParagraph(`Batas pembayaran sebelumnya: ${escapeHtml(formatDateEmail(order.expiresAt))}`)
        : "",
      emailBox("Stok produk sudah dikembalikan. Kamu masih bisa membuat pesanan baru dengan produk yang sama.", "warning"),
    ].join(""),
    cta: { label: "Buat Pesanan Baru", url: urls.shop },
    footerNote: "Butuh bantuan? Hubungi tim kami melalui halaman kontak.",
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Pesanan ${order.orderNumber} telah kedaluwarsa karena pembayaran tidak diselesaikan.`,
    order.expiresAt ? `Batas pembayaran: ${formatDateEmail(order.expiresAt)}` : "",
    "",
    "Stok produk sudah dikembalikan. Kamu dapat membuat pesanan baru kapan saja:",
    urls.shop,
    "",
    brand.name,
  ].filter((line) => line !== "").join("\n");

  return { subject, html, text };
}
