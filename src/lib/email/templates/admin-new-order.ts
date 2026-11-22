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
import { orderSummaryRows, orderUrls, shippingAddressText } from "../order-helpers";

export function adminNewOrderEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `[Pesanan Baru] ${order.orderNumber} — ${order.customerName}`;

  const html = renderEmail({
    brand,
    preheader: `Pesanan baru dari ${order.customerName}.`,
    title: "Pesanan Baru Masuk",
    bodyHtml: [
      emailParagraph(`Pesanan baru <strong>${escapeHtml(order.orderNumber)}</strong> telah dibuat.`),
      emailDetails([
        { label: "Pelanggan", value: escapeHtml(order.customerName) },
        { label: "Email", value: escapeHtml(order.email) },
        { label: "Telepon", value: escapeHtml(order.phone) },
        { label: "Waktu", value: escapeHtml(formatDateEmail(order.createdAt)) },
        { label: "Pembayaran", value: escapeHtml(order.paymentMethod ?? order.paymentStatus) },
        { label: "Total", value: escapeHtml(new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(order.grandTotal)), strong: true },
      ]),
      emailItems(order.items.map((item) => ({ name: item.name, variant: item.variant, quantity: item.quantity, total: item.total }))),
      emailDetails(orderSummaryRows(order)),
      emailBox(
        `<strong>Alamat pengiriman</strong><br />${escapeHtml(shippingAddressText(order)).replace(/\n/g, "<br />")}`,
      ),
      order.notes ? emailParagraph(`Catatan: ${escapeHtml(order.notes)}`) : "",
    ].join(""),
    cta: { label: "Buka Admin Pesanan", url: urls.adminOrders },
    footerNote: "Email ini dikirim ke alamat toko karena notifikasi admin aktif.",
  });

  const text = [
    `Pesanan baru ${order.orderNumber}`,
    `Pelanggan: ${order.customerName} (${order.email})`,
    `Total: ${order.grandTotal}`,
    "",
    ...order.items.map((item) => `- ${item.name} x${item.quantity} = ${item.total}`),
    "",
    `Alamat: ${shippingAddressText(order)}`,
    "",
    `Buka admin: ${urls.adminOrders}`,
  ].join("\n");

  return { subject, html, text };
}
