import { emailDetails, emailParagraph, escapeHtml, formatDateEmail, formatRupiahEmail, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderUrls } from "../order-helpers";

export function adminPaymentReceivedEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `[Pembayaran Diterima] ${order.orderNumber} — ${formatRupiahEmail(order.grandTotal)}`;

  const html = renderEmail({
    brand,
    preheader: `Pembayaran pesanan ${order.orderNumber} telah diterima.`,
    title: "Pembayaran Diterima",
    bodyHtml: [
      emailParagraph(`Pembayaran untuk pesanan <strong>${escapeHtml(order.orderNumber)}</strong> telah diterima.`),
      emailDetails([
        { label: "Pelanggan", value: escapeHtml(order.customerName) },
        { label: "Email", value: escapeHtml(order.email) },
        { label: "Total", value: escapeHtml(formatRupiahEmail(order.grandTotal)), strong: true },
        { label: "Waktu", value: escapeHtml(formatDateEmail(order.paidAt ?? new Date())) },
        { label: "Metode", value: escapeHtml(order.paymentMethod ?? "-") },
      ]),
      emailParagraph("Pesanan otomatis masuk ke status diproses. Segera siapkan pengiriman."),
    ].join(""),
    cta: { label: "Buka Admin Pesanan", url: urls.adminOrders },
    footerNote: "Email ini dikirim ke alamat toko karena notifikasi admin aktif.",
  });

  const text = [
    `Pembayaran diterima untuk pesanan ${order.orderNumber}.`,
    `Pelanggan: ${order.customerName} (${order.email})`,
    `Total: ${formatRupiahEmail(order.grandTotal)}`,
    `Metode: ${order.paymentMethod ?? "-"}`,
    "",
    `Buka admin: ${urls.adminOrders}`,
  ].join("\n");

  return { subject, html, text };
}
