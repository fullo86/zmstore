import {
  emailBox,
  emailDetails,
  emailItems,
  emailParagraph,
  escapeHtml,
  formatDateEmail,
  renderEmail,
} from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import {
  orderDetailsPlainText,
  orderSummaryRows,
  orderUrls,
  shippingAddressText,
} from "../order-helpers";

export function paymentSuccessEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Pembayaran berhasil — ${order.orderNumber}`;

  const html = renderEmail({
    brand,
    preheader: `Pembayaran pesanan ${order.orderNumber} telah kami terima.`,
    title: "Pembayaran Berhasil",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Pembayaran sebesar <strong>${escapeHtml(new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(order.grandTotal))}</strong> untuk pesanan <strong>${escapeHtml(order.orderNumber)}</strong> telah kami terima.`),
      order.paidAt
        ? emailParagraph(`Waktu pembayaran: ${escapeHtml(formatDateEmail(order.paidAt))}`)
        : "",
      emailBox("<strong>Pesanan kamu sedang diproses.</strong> Kami akan mengirim kabar lagi saat pesanan dikirim."),
      emailItems(order.items.map((item) => ({ name: item.name, variant: item.variant, quantity: item.quantity, total: item.total }))),
      emailDetails(orderSummaryRows(order)),
      emailBox(
        `<strong>Alamat pengiriman</strong><br />${escapeHtml(shippingAddressText(order)).replace(/\n/g, "<br />")}`,
      ),
    ].join(""),
    cta: { label: "Lihat Pesanan", url: urls.detail },
    footerNote: `Terima kasih sudah berbelanja di ${brand.name}.`,
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Pembayaran untuk pesanan ${order.orderNumber} telah kami terima.`,
    order.paidAt ? `Waktu pembayaran: ${formatDateEmail(order.paidAt)}` : "",
    "",
    orderDetailsPlainText(order),
    "",
    `Alamat pengiriman:\n${shippingAddressText(order)}`,
    "",
    `Lihat pesanan: ${urls.detail}`,
    "",
    brand.name,
  ].filter((line) => line !== "").join("\n");

  return { subject, html, text };
}
