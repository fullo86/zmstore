import type { EmailBrand } from "./layout";

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

export const EMAIL_TEMPLATE_LABELS: Record<EmailTemplateName, string> = {
  verification: "Verifikasi email",
  welcome: "Sambutan",
  "password-reset": "Reset password",
  "password-changed": "Password diubah",
  "order-created": "Pesanan dibuat",
  "payment-instructions": "Instruksi pembayaran",
  "payment-success": "Pembayaran berhasil",
  "payment-failed": "Pembayaran gagal",
  "order-cancelled": "Pesanan dibatalkan",
  "order-expired": "Pesanan kedaluwarsa",
  "order-processing": "Pesanan diproses",
  "order-shipped": "Pesanan dikirim",
  "order-delivered": "Pesanan tiba/selesai",
  "refund-processed": "Refund diproses",
  "payment-reminder": "Pengingat pembayaran",
  "admin-new-order": "Admin: pesanan baru",
  "admin-payment-received": "Admin: pembayaran diterima",
  "newsletter-confirmation": "Konfirmasi newsletter",
};

export type EmailTemplateName =
  | "verification"
  | "welcome"
  | "password-reset"
  | "password-changed"
  | "order-created"
  | "payment-instructions"
  | "payment-success"
  | "payment-failed"
  | "order-cancelled"
  | "order-expired"
  | "order-processing"
  | "order-shipped"
  | "order-delivered"
  | "refund-processed"
  | "payment-reminder"
  | "admin-new-order"
  | "admin-payment-received"
  | "newsletter-confirmation";

export interface VerificationEmailData {
  name: string;
  verifyUrl: string;
  expiresHours: number;
}

export interface WelcomeEmailData {
  name: string;
}

export interface PasswordResetEmailData {
  name: string;
  resetUrl: string;
  expiresMinutes: number;
}

export interface PasswordChangedEmailData {
  name: string;
  changedAt: Date | string;
  email: string;
}

export interface EmailOrderItem {
  name: string;
  variant: string | null;
  sku: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface EmailOrderData {
  orderNumber: string;
  status: string;
  statusLabel: string;
  paymentStatus: string;
  customerName: string;
  recipientName: string;
  email: string;
  phone: string;
  items: EmailOrderItem[];
  subtotal: number;
  discount: number;
  couponCode: string | null;
  shippingCost: number;
  tax: number;
  grandTotal: number;
  shippingMethod: "courier" | "pickup";
  courier: string | null;
  service: string | null;
  etd: string | null;
  trackingNumber: string | null;
  createdAt: Date | string | null;
  expiresAt: Date | string | null;
  paidAt: Date | string | null;
  cancelledAt: Date | string | null;
  paymentMethod: string | null;
  vaNumber: string | null;
  billKey: string | null;
  billerCode: string | null;
  paymentStore: string | null;
  paymentCode: string | null;
  paymentExpiresAt: Date | string | null;
  qrUrl: string | null;
  deeplinkUrl: string | null;
  cancelReason: string | null;
  cancelledBy: "customer" | "admin" | "system" | null;
  notes: string | null;
  shippingAddress: string;
  refundAmount?: number | null;
  refundReason?: string | null;
}

export interface OrderTemplateContext {
  brand: EmailBrand;
  order: EmailOrderData;
}
