import { emailBox, emailParagraph, escapeHtml, joinUrl, renderEmail } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate, EmailOrderData } from "../types";
import { orderUrls } from "../order-helpers";

export function orderShippedEmail(order: EmailOrderData, brand: EmailBrand): EmailTemplate {
  const urls = orderUrls(brand, order.orderNumber);
  const subject = `Pesanan ${order.orderNumber} telah dikirim — ${brand.name}`;
  const courier = (order.courier ?? "").toUpperCase();
  const trackingUrl = order.trackingNumber
    ? joinUrl(brand.appUrl, `/order/${encodeURIComponent(order.orderNumber)}`)
    : urls.detail;

  const html = renderEmail({
    brand,
    preheader: order.trackingNumber
      ? `Pesanan ${order.orderNumber} dikirim. Nomor resi ${order.trackingNumber}.`
      : `Pesanan ${order.orderNumber} telah dikirim.`,
    title: "Pesanan Telah Dikirim",
    bodyHtml: [
      emailParagraph(`Halo ${escapeHtml(order.customerName)},`),
      emailParagraph(`Pesanan <strong>${escapeHtml(order.orderNumber)}</strong> sudah diserahkan ke kurir dan sedang dalam perjalanan.`),
      emailBox(
        [
          courier ? `<strong>Kurir:</strong> ${escapeHtml(courier)}${order.service ? ` — ${escapeHtml(order.service)}` : ""}` : "",
          order.trackingNumber
            ? `<br /><strong>Nomor resi:</strong> <span style="font-family:monospace;font-size:15px;letter-spacing:1px;">${escapeHtml(order.trackingNumber)}</span>`
            : "",
          order.etd ? `<br /><strong>Estimasi tiba:</strong> ${escapeHtml(order.etd)}` : "",
        ].filter(Boolean).join(""),
      ),
      emailParagraph("Gunakan nomor resi di atas untuk melacak posisi paket melalui situs kurir."),
    ].join(""),
    cta: { label: "Lacak Pesanan", url: trackingUrl },
    footerNote: "Pastikan ada orang di alamat tujuan saat paket tiba.",
  });

  const text = [
    `Halo ${order.customerName},`,
    "",
    `Pesanan ${order.orderNumber} sudah dikirim.`,
    courier ? `Kurir: ${courier}${order.service ? ` — ${order.service}` : ""}` : "",
    order.trackingNumber ? `Nomor resi: ${order.trackingNumber}` : "",
    order.etd ? `Estimasi tiba: ${order.etd}` : "",
    "",
    `Lihat pesanan: ${trackingUrl}`,
    "",
    brand.name,
  ].filter((line) => line !== "").join("\n");

  return { subject, html, text };
}
