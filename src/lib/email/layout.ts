export interface EmailBrand {
  name: string;
  email: string;
  phone: string;
  address: string;
  appUrl: string;
  tagline?: string;
}

export interface EmailCta {
  label: string;
  url: string;
}

export interface RenderEmailInput {
  brand: EmailBrand;
  preheader?: string;
  title: string;
  bodyHtml: string;
  cta?: EmailCta;
  footerNote?: string;
}

const FONT_SANS = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const FONT_SERIF = "Georgia,'Times New Roman',serif";

/** Escape seluruh nilai dinamis sebelum dimasukkan ke HTML email. */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatRupiahEmail(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return "Rp 0";
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

export function formatDateEmail(date: Date | string | null | undefined): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(date));
}

export function formatShortDateEmail(date: Date | string | null | undefined): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(date));
}

export function joinUrl(appUrl: string, path: string): string {
  return `${appUrl.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

export function renderEmail({
  brand,
  preheader,
  title,
  bodyHtml,
  cta,
  footerNote,
}: RenderEmailInput): string {
  const year = new Date().getFullYear();
  const safeName = escapeHtml(brand.name);
  const safeEmail = escapeHtml(brand.email);
  const safePhone = escapeHtml(brand.phone);
  const safeAddress = escapeHtml(brand.address);
  const contactUrl = joinUrl(brand.appUrl, "/contact");
  const privacyUrl = joinUrl(brand.appUrl, "/privacy");
  const homeUrl = joinUrl(brand.appUrl, "/");

  return `<!DOCTYPE html>
<html lang="id" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f0e8;font-family:${FONT_SANS};color:#1f1c18;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  ${preheader ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;mso-hide:all;">${escapeHtml(preheader)}</div>` : ""}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f0e8;">
    <tr>
      <td align="center" style="padding:32px 12px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border-collapse:collapse;">
          <tr>
            <td style="background-color:#1f1c18;padding:30px 32px;">
              <a href="${escapeHtml(homeUrl)}" style="font-family:${FONT_SERIF};font-size:20px;line-height:1;letter-spacing:6px;color:#ffffff;text-decoration:none;text-transform:uppercase;font-weight:600;">${safeName}</a>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 32px 8px 32px;">
              <h1 style="margin:0 0 18px 0;font-family:${FONT_SERIF};font-size:26px;line-height:1.25;font-weight:400;color:#1f1c18;">${escapeHtml(title)}</h1>
              <div style="font-family:${FONT_SANS};font-size:14px;line-height:1.75;color:#4b463f;">${bodyHtml}</div>
              ${cta ? `
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 8px 0;">
                <tr>
                  <td style="background-color:#1f1c18;">
                    <a href="${escapeHtml(cta.url)}" style="display:inline-block;padding:14px 28px;font-family:${FONT_SANS};font-size:12px;line-height:1;letter-spacing:2px;text-transform:uppercase;color:#ffffff;text-decoration:none;font-weight:600;">${escapeHtml(cta.label)}</a>
                  </td>
                </tr>
              </table>` : ""}
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 36px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e7e1d8;">
                <tr>
                  <td style="padding-top:22px;font-family:${FONT_SANS};font-size:12px;line-height:1.7;color:#7a746b;">
                    ${footerNote ? `<p style="margin:0 0 14px 0;">${escapeHtml(footerNote)}</p>` : ""}
                    <p style="margin:0 0 4px 0;font-weight:600;color:#1f1c18;">${safeName}</p>
                    <p style="margin:0;">${safeEmail}${safePhone ? ` &middot; ${safePhone}` : ""}</p>
                    ${safeAddress ? `<p style="margin:2px 0 0 0;">${safeAddress}</p>` : ""}
                    <p style="margin:14px 0 0 0;">
                      <a href="${escapeHtml(contactUrl)}" style="color:#1f1c18;text-decoration:underline;">Hubungi kami</a>
                      &nbsp;&middot;&nbsp;
                      <a href="${escapeHtml(privacyUrl)}" style="color:#1f1c18;text-decoration:underline;">Kebijakan privasi</a>
                    </p>
                    <p style="margin:16px 0 0 0;color:#9a948b;">&copy; ${year} ${safeName}. Email ini dikirim otomatis, mohon tidak membalas langsung.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/** Sub-helper: paragraf standar. */
export function emailParagraph(value: string): string {
  return `<p style="margin:0 0 14px 0;">${value}</p>`;
}

/** Sub-helper: daftar baris label/nilai. Nilai sudah harus di-escape pemanggil. */
export function emailDetails(rows: { label: string; value: string; strong?: boolean }[]): string {
  const html = rows
    .map((row) => `<tr>
      <td style="padding:7px 0;font-family:${FONT_SANS};font-size:13px;color:#7a746b;vertical-align:top;">${escapeHtml(row.label)}</td>
      <td style="padding:7px 0;font-family:${FONT_SANS};font-size:13px;color:#1f1c18;text-align:right;vertical-align:top;${row.strong ? "font-weight:700;" : ""}">${row.value}</td>
    </tr>`)
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 20px 0;border-top:1px solid #e7e1d8;border-bottom:1px solid #e7e1d8;">${html}</table>`;
}

/** Sub-helper: kotak informasi penting (instruksi pembayaran, alamat, dsb). */
export function emailBox(html: string, tone: "neutral" | "warning" = "neutral"): string {
  const background = tone === "warning" ? "#fdf6e7" : "#f7f4ee";
  const border = tone === "warning" ? "#e6c98a" : "#e7e1d8";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 20px 0;background-color:${background};border:1px solid ${border};">
    <tr><td style="padding:16px 18px;font-family:${FONT_SANS};font-size:13px;line-height:1.7;color:#1f1c18;">${html}</td></tr>
  </table>`;
}

/** Sub-helper: tabel item pesanan. */
export function emailItems(
  items: { name: string; variant: string | null; quantity: number; total: number }[],
): string {
  const rows = items
    .map(
      (item) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #efebe4;font-family:${FONT_SANS};font-size:13px;color:#1f1c18;vertical-align:top;">
          ${escapeHtml(item.name)}
          ${item.variant ? `<br /><span style="font-size:11px;color:#7a746b;">${escapeHtml(item.variant)}</span>` : ""}
        </td>
        <td style="padding:10px 0;border-bottom:1px solid #efebe4;font-family:${FONT_SANS};font-size:13px;color:#7a746b;text-align:center;vertical-align:top;">${item.quantity}x</td>
        <td style="padding:10px 0;border-bottom:1px solid #efebe4;font-family:${FONT_SANS};font-size:13px;color:#1f1c18;text-align:right;vertical-align:top;">${escapeHtml(formatRupiahEmail(item.total))}</td>
      </tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 18px 0;">
    <tr>
      <td style="padding-bottom:6px;font-family:${FONT_SANS};font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:#9a948b;">Item</td>
      <td style="padding-bottom:6px;font-family:${FONT_SANS};font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:#9a948b;text-align:center;">Qty</td>
      <td style="padding-bottom:6px;font-family:${FONT_SANS};font-size:10px;letter-spacing:1.4px;text-transform:uppercase;color:#9a948b;text-align:right;">Total</td>
    </tr>
    ${rows}
  </table>`;
}
