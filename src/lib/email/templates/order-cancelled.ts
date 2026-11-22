import { emailBox, emailDetails, emailParagraph, escapeHtml, formatDateEmail, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderSummaryRows, orderUrls } from "../order-helpers";

function cancelledByLabel(order: EmailOrderData, brandName: string): string {
  if (order.cancelledBy === "customer") return "kamu";
  if (order.cancelledBy === "admin") return `tim ${brandName}`;
  return "sistem";
}

export function orderCancelledEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Pesanan ${order.orderNumber} dibatalkan — ${brand.name}`;
  const by = cancelledByLabel(order, brand.name);

  const html = renderEmail({
    brand,
    preheader: `Pesanan ${order.orderNumber} telah dibatalkan.`,
    title: "Pesanan Dibatalkan",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Pesanan <strong>${escapeHtml(order.orderNumber)}</strong> telah dibatalkan oleh ${escapeHtml(by)}.`),
      order.cancelReason
        ? emailBox(`<strong>Alasan pembatalan:</strong><br />${escapeHtml(order.cancelReason)}`, "warning")
        : "",
      order.cancelledAt
        ? emailParagraph(`Waktu pembatalan: ${escapeHtml(formatDateEmail(order.cancelledAt))}`)
        : "",
      emailDetails(orderSummaryRows(order)),
      emailParagraph("Stok produk sudah dikembalikan. Kamu dapat membuat pesanan baru kapan saja."),
    ].join(""),
    cta: { label: "Belanja Lagi", url: urls.shop },
    footerNote: "Jika pembatalan ini tidak kamu harapkan, hubungi layanan pelanggan kami.",
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Pesanan ${order.orderNumber} telah dibatalkan oleh ${by}.`,
    order.cancelReason ? `Alasan: ${order.cancelReason}` : "",
    order.cancelledAt ? `Waktu pembatalan: ${formatDateEmail(order.cancelledAt)}` : "",
    "",
    `Total pesanan: ${order.grandTotal}`,
    "Stok produk sudah dikembalikan. Kamu dapat membuat pesanan baru kapan saja.",
    "",
    `Belanja lagi: ${urls.shop}`,
    "",
    brand.name,
  ].filter((line) => line !== "").join("\n");

  return { subject, html, text };
}
