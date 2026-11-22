import { describe, expect, it } from "vitest";
import { escapeHtml, formatRupiahEmail, renderEmail } from "@/lib/email/layout";
import type { EmailBrand } from "@/lib/email/layout";
import type { EmailOrderData } from "@/lib/email/types";
import { verificationEmail } from "@/lib/email/templates/verification";
import { passwordResetEmail } from "@/lib/email/templates/password-reset";
import { orderCreatedEmail } from "@/lib/email/templates/order-created";

const brand: EmailBrand = {
  name: "ZMSTORE",
  email: "hello@zmstore.id",
  phone: "0812-3456-7890",
  address: "Jl. Senopati No. 88, Jakarta",
  appUrl: "https://zmstore.id",
  tagline: "Modern Fashion, Timeless Elegance",
};

function order(overrides: Partial<EmailOrderData> = {}): EmailOrderData {
  return {
    orderNumber: "LMR-2026-0001",
    status: "PENDING",
    statusLabel: "Menunggu Pembayaran",
    paymentStatus: "UNPAID",
    customerName: "Budi Santoso",
    recipientName: "Budi Santoso",
    email: "budi@example.com",
    phone: "08123456789",
    items: [
      { name: "Kemeja Linen", variant: "Putih / M", sku: "SKU-1", quantity: 2, unitPrice: 150_000, total: 300_000 },
    ],
    subtotal: 300_000,
    discount: 0,
    couponCode: null,
    shippingCost: 20_000,
    tax: 0,
    grandTotal: 320_000,
    shippingMethod: "courier",
    courier: "JNE",
    service: "REG",
    etd: "2-3 hari",
    trackingNumber: null,
    createdAt: new Date("2026-01-01T10:00:00Z"),
    expiresAt: new Date("2026-01-02T10:00:00Z"),
    paidAt: null,
    cancelledAt: null,
    paymentMethod: "BCA Virtual Account",
    vaNumber: "1234567890",
    billKey: null,
    billerCode: null,
    paymentStore: null,
    paymentCode: null,
    paymentExpiresAt: new Date("2026-01-02T10:00:00Z"),
    qrUrl: null,
    deeplinkUrl: null,
    cancelReason: null,
    cancelledBy: null,
    notes: null,
    shippingAddress: "Jl. Melati No. 1, Jakarta",
    ...overrides,
  };
}

describe("escapeHtml", () => {
  it("escapes every HTML-sensitive character", () => {
    expect(escapeHtml(`<script>alert("x") & 'y'</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot;) &amp; &#39;y&#39;&lt;/script&gt;",
    );
  });

  it("renders nullish values as an empty string", () => {
    expect(escapeHtml(null)).toBe("");
    expect(escapeHtml(undefined)).toBe("");
  });

  it("escapes dynamic values in the rendered layout", () => {
    const html = renderEmail({
      brand: { ...brand, name: "Toko <script>" },
      title: "Judul <b>",
      bodyHtml: "<p>Aman</p>",
    });
    expect(html).not.toContain("<script>");
    expect(html).toContain("Toko &lt;script&gt;");
    expect(html).toContain("Judul &lt;b&gt;");
  });
});

describe("formatRupiahEmail", () => {
  it("formats IDR values used inside email templates", () => {
    expect(formatRupiahEmail(320_000)).toBe("Rp 320.000");
    expect(formatRupiahEmail("1500000")).toBe("Rp 1.500.000");
    expect(formatRupiahEmail(null)).toBe("Rp 0");
  });
});

describe("verificationEmail", () => {
  it("has an Indonesian subject and a verification CTA", () => {
    const content = verificationEmail(
      { name: "Budi", verifyUrl: "https://zmstore.id/verify-email?token=abc", expiresHours: 24 },
      brand,
    );
    expect(content.subject).toBe("Verifikasi email kamu — ZMSTORE");
    expect(content.html).toContain("Verifikasi Email");
    expect(content.html).toContain('href="https://zmstore.id/verify-email?token=abc"');
    expect(content.html).toContain("24 jam");
    expect(content.text).toContain("https://zmstore.id/verify-email?token=abc");
  });

  it("escapes a malicious customer name", () => {
    const content = verificationEmail(
      { name: `<img src=x onerror=alert(1)>`, verifyUrl: "https://zmstore.id/verify", expiresHours: 24 },
      brand,
    );
    expect(content.html).not.toContain("<img src=x");
    expect(content.html).toContain("&lt;img src=x");
  });
});

describe("passwordResetEmail", () => {
  it("has a reset subject, CTA, and expiry warning", () => {
    const content = passwordResetEmail(
      { name: "Budi", resetUrl: "https://zmstore.id/reset-password?token=xyz", expiresMinutes: 60 },
      brand,
    );
    expect(content.subject).toBe("Reset password — ZMSTORE");
    expect(content.html).toContain("Reset Password");
    expect(content.html).toContain('href="https://zmstore.id/reset-password?token=xyz"');
    expect(content.html).toContain("60 menit");
  });
});

describe("orderCreatedEmail", () => {
  it("uses a payment CTA and includes order details when unpaid", () => {
    const content = orderCreatedEmail(order(), brand);
    expect(content.subject).toBe("Pesanan LMR-2026-0001 diterima — ZMSTORE");
    expect(content.html).toContain("Bayar Sekarang");
    expect(content.html).toContain("https://zmstore.id/payment/LMR-2026-0001");
    expect(content.html).toContain("Rp 320.000");
    expect(content.html).toContain("1234567890");
  });

  it("switches the CTA to order detail when already paid", () => {
    const content = orderCreatedEmail(order({ paymentStatus: "PAID", paidAt: new Date() }), brand);
    expect(content.html).toContain("Lihat Pesanan");
    expect(content.html).toContain("Pembayaran sudah kami terima");
    expect(content.html).not.toContain("Bayar Sekarang");
  });

  it("escapes the customer name and notes", () => {
    const content = orderCreatedEmail(
      order({ customerName: "<b>Budi</b>", notes: `<script>alert(1)</script>` }),
      brand,
    );
    expect(content.html).not.toContain("<b>Budi</b>");
    expect(content.html).not.toContain("<script>alert(1)</script>");
    expect(content.html).toContain("&lt;b&gt;Budi&lt;/b&gt;");
  });
});
