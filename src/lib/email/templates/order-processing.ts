import { emailParagraph, escapeHtml, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderUrls } from "../order-helpers";

export function orderProcessingEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Pesanan ${order.orderNumber} sedang diproses — ${brand.name}`;

  const html = renderEmail({
    brand,
    preheader: `Pesanan ${order.orderNumber} sedang kami siapkan.`,
    title: order.status === "PACKED" ? "Pesanan Sedang Dikemas" : "Pesanan Sedang Diproses",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Kabar baik! Pesanan <strong>${escapeHtml(order.orderNumber)}</strong> sedang ${order.status === "PACKED" ? "dikemas" : "diproses"} oleh tim kami.`),
      emailParagraph("Kami akan mengirimkan nomor resi begitu pesanan diserahkan ke kurir."),
    ].join(""),
    cta: { label: "Lihat Pesanan", url: urls.detail },
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Pesanan ${order.orderNumber} sedang ${order.status === "PACKED" ? "dikemas" : "diproses"}.`,
    "Kami akan mengirimkan nomor resi begitu pesanan diserahkan ke kurir.",
    "",
    `Lihat pesanan: ${urls.detail}`,
    "",
    brand.name,
  ].join("\n");

  return { subject, html, text };
}
