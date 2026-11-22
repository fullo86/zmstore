import { emailParagraph, renderEmail, escapeHtml, joinUrl } from "../layout";
import type { EmailBrand } from "../layout";
import type { EmailTemplate } from "../types";

export interface NewsletterConfirmationData {
  email: string;
  unsubscribeUrl?: string | null;
}

export function newsletterConfirmationEmail(
  data: NewsletterConfirmationData,
  brand: EmailBrand,
): EmailTemplate {
  const subject = `Terima kasih sudah berlangganan ${brand.name}`;
  const html = renderEmail({
    brand,
    preheader: "Kamu akan menerima kabar terbaru dari kami.",
    title: "Langganan Newsletter Aktif",
    bodyHtml: [
      emailParagraph(`Terima kasih sudah berlangganan kabar terbaru ${escapeHtml(brand.name)}.`),
      emailParagraph("Kami akan mengirim info koleksi baru, promo, dan tips gaya pilihan langsung ke inbox kamu."),
      data.unsubscribeUrl
        ? emailParagraph(`Tidak ingin menerima email lagi? <a href="${escapeHtml(data.unsubscribeUrl)}" style="color:#1f1c18;">Berhenti berlangganan</a>.`)
        : "",
    ].join(""),
    cta: { label: "Lihat Koleksi", url: joinUrl(brand.appUrl, "/shop") },
  });

  const text = [
    `Terima kasih sudah berlangganan kabar terbaru ${brand.name}.`,
    "Kami akan mengirim info koleksi baru, promo, dan tips gaya pilihan.",
    data.unsubscribeUrl ? `Berhenti berlangganan: ${data.unsubscribeUrl}` : "",
    "",
    brand.name,
  ].filter(Boolean).join("\n");

  return { subject, html, text };
}
