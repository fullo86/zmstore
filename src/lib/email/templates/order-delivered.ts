import { emailParagraph, escapeHtml, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderUrls } from "../order-helpers";

export function orderDeliveredEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const completed = order.status === "COMPLETED";
  const subject = completed
    ? `Pesanan ${order.orderNumber} selesai — ${brand.name}`
    : `Pesanan ${order.orderNumber} telah tiba — ${brand.name}`;

  const html = renderEmail({
    brand,
    preheader: `Pesanan ${order.orderNumber} sudah sampai di tujuan.`,
    title: completed ? "Pesanan Selesai" : "Pesanan Telah Tiba",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Pesanan <strong>${escapeHtml(order.orderNumber)}</strong> sudah sampai di alamat tujuan.`),
      emailParagraph("Terima kasih sudah berbelanja! Kami sangat menghargai ulasanmu untuk membantu pelanggan lain."),
    ].join(""),
    cta: { label: "Tulis Ulasan", url: urls.reviews },
    footerNote: "Masalah dengan pesanan? Hubungi kami dalam 7 hari setelah paket diterima.",
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Pesanan ${order.orderNumber} sudah sampai di alamat tujuan.`,
    "Terima kasih sudah berbelanja! Tulis ulasanmu di:",
    urls.reviews,
    "",
    brand.name,
  ].join("\n");

  return { subject, html, text };
}
