import {
  escapeHtml,
  formatDateEmail,
  formatRupiahEmail,
  joinUrl,
} from "./layout";
import type { EmailBrand } from "./layout";
import type { EmailOrderData } from "./types";

export function orderUrls(brand: EmailBrand, orderNumber: string) {
  return {
    payment: joinUrl(brand.appUrl, `/payment/${encodeURIComponent(orderNumber)}`),
    detail: joinUrl(brand.appUrl, `/order/${encodeURIComponent(orderNumber)}`),
    accountOrders: joinUrl(brand.appUrl, "/account/orders"),
    reviews: joinUrl(brand.appUrl, "/account/reviews"),
    shop: joinUrl(brand.appUrl, "/shop"),
    adminOrders: joinUrl(brand.appUrl, "/admin/orders"),
  };
}

export function hasPaymentInstructions(order: EmailOrderData): boolean {
  return Boolean(
    order.vaNumber ||
      order.billKey ||
      order.paymentCode ||
      order.qrUrl ||
      order.deeplinkUrl,
  );
}

/** Instruksi pembayaran dalam HTML. Semua nilai dinamis di-escape. */
export function paymentInstructionsHtml(order: EmailOrderData): string {
  const rows: string[] = [];
  if (order.paymentMethod) {
    rows.push(`<p style="margin:0 0 6px 0;"><strong>Metode:</strong> ${escapeHtml(order.paymentMethod)}</p>`);
  }
  if (order.vaNumber) {
    rows.push(`<p style="margin:0 0 6px 0;"><strong>Nomor Virtual Account${order.paymentStore ? ` ${escapeHtml(order.paymentStore.toUpperCase())}` : ""}:</strong> <span style="font-family:monospace;font-size:16px;letter-spacing:1px;">${escapeHtml(order.vaNumber)}</span></p>`);
  }
  if (order.billerCode) {
    rows.push(`<p style="margin:0 0 6px 0;"><strong>Kode Biller:</strong> <span style="font-family:monospace;">${escapeHtml(order.billerCode)}</span></p>`);
  }
  if (order.billKey) {
    rows.push(`<p style="margin:0 0 6px 0;"><strong>Kode Bayar:</strong> <span style="font-family:monospace;font-size:16px;letter-spacing:1px;">${escapeHtml(order.billKey)}</span></p>`);
  }
  if (order.paymentCode) {
    rows.push(`<p style="margin:0 0 6px 0;"><strong>Kode Pembayaran:</strong> <span style="font-family:monospace;font-size:16px;letter-spacing:1px;">${escapeHtml(order.paymentCode)}</span></p>`);
  }
  if (!order.vaNumber && !order.billKey && !order.paymentCode && (order.qrUrl || order.deeplinkUrl)) {
    rows.push(`<p style="margin:0 0 6px 0;">Selesaikan pembayaran melalui tombol di bawah ini.</p>`);
  }
  rows.push(`<p style="margin:0;"><strong>Jumlah:</strong> ${escapeHtml(formatRupiahEmail(order.grandTotal))}</p>`);
  if (order.paymentExpiresAt) {
    rows.push(`<p style="margin:6px 0 0 0;"><strong>Batas pembayaran:</strong> ${escapeHtml(formatDateEmail(order.paymentExpiresAt))}</p>`);
  }
  return rows.join("");
}

export function orderSummaryRows(order: EmailOrderData): { label: string; value: string; strong?: boolean }[] {
  const rows: { label: string; value: string; strong?: boolean }[] = [
    { label: "Subtotal", value: formatRupiahEmail(order.subtotal) },
  ];
  if (order.discount > 0) {
    rows.push({
      label: `Diskon${order.couponCode ? ` (${order.couponCode})` : ""}`,
      value: `−${formatRupiahEmail(order.discount)}`,
    });
  }
  rows.push({
    label: "Pengiriman",
    value: order.shippingMethod === "pickup" ? "Ambil di toko" : formatRupiahEmail(order.shippingCost),
  });
  if (order.tax > 0) rows.push({ label: "PPN", value: formatRupiahEmail(order.tax) });
  rows.push({ label: "Total", value: formatRupiahEmail(order.grandTotal), strong: true });
  return rows;
}

export function shippingAddressText(order: EmailOrderData): string {
  const parts = [
    order.recipientName,
    order.phone,
    order.shippingAddress,
  ].filter(Boolean);
  return parts.join("\n");
}

export function orderDetailsPlainText(order: EmailOrderData): string {
  return [
    `Nomor pesanan: ${order.orderNumber}`,
    `Status: ${order.statusLabel}`,
    "",
    "Item:",
    ...order.items.map(
      (item) =>
        `- ${item.name}${item.variant ? ` (${item.variant})` : ""} x${item.quantity} = ${formatRupiahEmail(item.total)}`,
    ),
    "",
    `Subtotal: ${formatRupiahEmail(order.subtotal)}`,
    ...(order.discount > 0
      ? [`Diskon${order.couponCode ? ` (${order.couponCode})` : ""}: -${formatRupiahEmail(order.discount)}`]
      : []),
    `Pengiriman: ${order.shippingMethod === "pickup" ? "Ambil di toko" : formatRupiahEmail(order.shippingCost)}`,
    ...(order.tax > 0 ? [`PPN: ${formatRupiahEmail(order.tax)}`] : []),
    `Total: ${formatRupiahEmail(order.grandTotal)}`,
  ].join("\n");
}

export function paymentInstructionsPlainText(order: EmailOrderData): string {
  const lines: string[] = [];
  if (order.paymentMethod) lines.push(`Metode: ${order.paymentMethod}`);
  if (order.vaNumber) lines.push(`Nomor Virtual Account: ${order.vaNumber}`);
  if (order.billerCode) lines.push(`Kode Biller: ${order.billerCode}`);
  if (order.billKey) lines.push(`Kode Bayar: ${order.billKey}`);
  if (order.paymentCode) lines.push(`Kode Pembayaran: ${order.paymentCode}`);
  lines.push(`Jumlah: ${formatRupiahEmail(order.grandTotal)}`);
  if (order.paymentExpiresAt) lines.push(`Batas pembayaran: ${formatDateEmail(order.paymentExpiresAt)}`);
  return lines.join("\n");
}
