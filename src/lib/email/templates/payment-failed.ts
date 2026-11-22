import { emailBox, emailParagraph, escapeHtml, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderUrls } from "../order-helpers";

export function paymentFailedEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Pembayaran belum berhasil — ${order.orderNumber}`;

  const html = renderEmail({
    brand,
    preheader: `Pembayaran pesanan ${order.orderNumber} belum berhasil.`,
    title: "Pembayaran Belum Berhasil",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Kami belum menerima pembayaran untuk pesanan <strong>${escapeHtml(order.orderNumber)}</strong>.`),
      emailBox(
        "Jangan khawatir, kamu masih bisa mencoba lagi dengan metode pembayaran lain melalui halaman pesanan.",
        "warning",
      ),
      emailParagraph("Jika kamu merasa sudah membayar, hubungi kami dengan menyertakan nomor pesanan agar dapat kami periksa."),
    ].join(""),
    cta: { label: "Coba Bayar Lagi", url: urls.payment },
    footerNote: "Pesanan yang tidak dibayarkan akan dibatalkan otomatis.",
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Kami belum menerima pembayaran untuk pesanan ${order.orderNumber}.`,
    "Kamu masih bisa mencoba lagi melalui halaman pembayaran:",
    urls.payment,
    "",
    "Jika kamu merasa sudah membayar, hubungi kami dengan menyertakan nomor pesanan.",
    "",
    brand.name,
  ].join("\n");

  return { subject, html, text };
}
