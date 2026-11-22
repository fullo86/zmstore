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
  hasPaymentInstructions,
  orderDetailsPlainText,
  orderSummaryRows,
  orderUrls,
  paymentInstructionsHtml,
  paymentInstructionsPlainText,
  shippingAddressText,
} from "../order-helpers";

export function orderCreatedEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const paid = order.paymentStatus === "PAID";
  const subject = `Pesanan ${order.orderNumber} diterima — ${brand.name}`;

  const paymentBlock = paid
    ? emailBox("<strong>Pembayaran sudah kami terima.</strong> Pesanan akan segera diproses.")
    : hasPaymentInstructions(order)
      ? emailBox(
          `<strong>Instruksi pembayaran</strong><br />${paymentInstructionsHtml(order)}`,
          "warning",
        )
      : emailBox(
          `<strong>Selesaikan pembayaran</strong><br />Pilih metode pembayaran melalui halaman pesanan sebelum batas waktu berakhir.`,
          "warning",
        );

  const html = renderEmail({
    brand,
    preheader: `Pesanan ${order.orderNumber} berhasil dibuat.`,
    title: "Pesanan Berhasil Dibuat",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Terima kasih! Pesanan <strong>${escapeHtml(order.orderNumber)}</strong> sudah kami terima dan stok sudah direservasi untukmu.`),
      paymentBlock,
      emailItems(order.items.map((item) => ({ name: item.name, variant: item.variant, quantity: item.quantity, total: item.total }))),
      emailDetails(orderSummaryRows(order)),
      order.expiresAt
        ? emailParagraph(`Batas waktu pembayaran: <strong>${escapeHtml(formatDateEmail(order.expiresAt))}</strong>.`)
        : "",
      emailBox(
        `<strong>Alamat pengiriman</strong><br />${escapeHtml(shippingAddressText(order)).replace(/\n/g, "<br />")}`,
      ),
      order.notes ? emailParagraph(`Catatan pesanan: ${escapeHtml(order.notes)}`) : "",
    ].join(""),
    cta: paid ? { label: "Lihat Pesanan", url: urls.detail } : { label: "Bayar Sekarang", url: urls.payment },
    footerNote: `Simpan nomor pesanan ${order.orderNumber} untuk mengecek status kapan saja.`,
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Pesanan ${order.orderNumber} sudah kami terima.`,
    "",
    orderDetailsPlainText(order),
    "",
    ...(paid ? ["Pembayaran sudah kami terima."] : [paymentInstructionsPlainText(order)]),
    "",
    order.expiresAt ? `Batas pembayaran: ${formatDateEmail(order.expiresAt)}` : "",
    "",
    `Alamat pengiriman:\n${shippingAddressText(order)}`,
    "",
    paid ? `Lihat pesanan: ${urls.detail}` : `Bayar sekarang: ${urls.payment}`,
    "",
    brand.name,
  ].filter((line) => line !== "").join("\n");

  return { subject, html, text };
}
