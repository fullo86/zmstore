import "server-only";

import { after } from "next/server";
import { Op } from "sequelize";
import {
  Order, OrderItem, Payment, Shipment, OrderStatusHistory, Refund, EmailLog, User,
} from "@/models";
import { getEmailBrand } from "@/lib/email/brand";
import { sendMail, type MailResult } from "@/lib/mailer";
import { getStoreSettings } from "@/lib/settings";
import { ORDER_STATUS_LABELS, toNumber } from "@/lib/utils";
import type { EmailBrand } from "@/lib/email/layout";
import type { EmailOrderData, EmailTemplate, EmailTemplateName } from "@/lib/email/types";
import { orderCreatedEmail } from "@/lib/email/templates/order-created";
import { paymentInstructionsEmail } from "@/lib/email/templates/payment-instructions";
import { paymentSuccessEmail } from "@/lib/email/templates/payment-success";
import { paymentFailedEmail } from "@/lib/email/templates/payment-failed";
import { orderCancelledEmail } from "@/lib/email/templates/order-cancelled";
import { orderExpiredEmail } from "@/lib/email/templates/order-expired";
import { orderProcessingEmail } from "@/lib/email/templates/order-processing";
import { orderShippedEmail } from "@/lib/email/templates/order-shipped";
import { orderDeliveredEmail } from "@/lib/email/templates/order-delivered";
import { refundProcessedEmail } from "@/lib/email/templates/refund-processed";
import { paymentReminderEmail } from "@/lib/email/templates/payment-reminder";
import { adminNewOrderEmail } from "@/lib/email/templates/admin-new-order";
import { adminPaymentReceivedEmail } from "@/lib/email/templates/admin-payment-received";

export const ORDER_TEMPLATE_NAMES: EmailTemplateName[] = [
  "order-created",
  "payment-instructions",
  "payment-success",
  "payment-failed",
  "order-cancelled",
  "order-expired",
  "order-processing",
  "order-shipped",
  "order-delivered",
  "refund-processed",
  "payment-reminder",
  "admin-new-order",
  "admin-payment-received",
];

const ADMIN_TEMPLATES = new Set<EmailTemplateName>(["admin-new-order", "admin-payment-received"]);
const inFlight = new Set<string>();

function isOrderTemplate(value: string): value is EmailTemplateName {
  return (ORDER_TEMPLATE_NAMES as string[]).includes(value);
}

function buildAddress(order: Order): string {
  const snapshot = order.shipping_address;
  const parts = [
    snapshot?.address,
    snapshot?.district_name,
    snapshot?.city_name,
    snapshot?.province_name,
    snapshot?.postal_code,
  ]
    .map((part) => (typeof part === "string" ? part.trim() : ""))
    .filter(Boolean);
  return parts.join(", ");
}

function cancellationInfo(order: Order): Pick<EmailOrderData, "cancelReason" | "cancelledBy" | "cancelledAt"> {
  const history = order.statusHistory ?? [];
  const lastCancel = [...history]
    .reverse()
    .find((entry) => entry.status === "CANCELLED" || entry.status === "FAILED" || entry.status === "EXPIRED");

  let cancelledBy: EmailOrderData["cancelledBy"] = null;
  if (lastCancel) {
    if (lastCancel.changed_by == null) cancelledBy = "system";
    else if (order.user_id && lastCancel.changed_by === order.user_id) cancelledBy = "customer";
    else cancelledBy = "admin";
  }

  return {
    cancelReason: lastCancel?.note ?? null,
    cancelledBy,
    cancelledAt: order.cancelled_at ?? lastCancel?.created_at ?? null,
  };
}

async function loadOrderData(orderId: number): Promise<EmailOrderData | null> {
  const order = await Order.findByPk(orderId, {
    include: [
      { model: OrderItem, as: "items" },
      {
        model: Payment,
        as: "payments",
        separate: true,
        order: [["created_at", "DESC"]],
        limit: 5,
      },
      { model: Shipment, as: "shipment" },
      {
        model: OrderStatusHistory,
        as: "statusHistory",
        separate: true,
        order: [["created_at", "ASC"]],
      },
      { model: User, as: "user", attributes: ["id", "name", "email"] },
    ],
  });
  if (!order) return null;

  const payment = order.payments?.[0] ?? null;
  let refund: Refund | null = null;
  if (order.payment_status === "REFUNDED") {
    refund = await Refund.findOne({ where: { order_id: order.id }, order: [["created_at", "DESC"]] });
  }

  const cancel = cancellationInfo(order);

  return {
    orderNumber: order.order_number,
    status: order.status,
    statusLabel: ORDER_STATUS_LABELS[order.status] ?? order.status,
    paymentStatus: order.payment_status,
    customerName: order.customer_name,
    recipientName: (order.shipping_address as { recipient_name?: string } | null)?.recipient_name ?? order.customer_name,
    email: order.customer_email || order.user?.email || "",
    phone: order.customer_phone,
    items: (order.items ?? []).map((item) => ({
      name: item.product_name,
      variant: item.variant_label,
      sku: item.product_sku,
      quantity: item.quantity,
      unitPrice: toNumber(item.unit_price),
      total: toNumber(item.total_price),
    })),
    subtotal: toNumber(order.subtotal),
    discount: toNumber(order.discount),
    couponCode: order.coupon_code,
    shippingCost: toNumber(order.shipping_cost),
    tax: toNumber(order.tax),
    grandTotal: toNumber(order.grand_total),
    shippingMethod: order.shipping_method,
    courier: order.shipping_courier,
    service: order.shipping_service,
    etd: order.shipping_etd,
    trackingNumber: order.shipment?.tracking_number ?? null,
    createdAt: order.created_at,
    expiresAt: order.expires_at,
    paidAt: order.paid_at,
    cancelledAt: cancel.cancelledAt,
    paymentMethod: payment?.method_label ?? payment?.payment_type ?? null,
    vaNumber: payment?.va_number ?? null,
    billKey: payment?.bill_key ?? null,
    billerCode: payment?.biller_code ?? null,
    paymentStore: payment?.store ?? null,
    paymentCode: payment?.payment_code ?? null,
    paymentExpiresAt: payment?.expiry_time ?? order.expires_at,
    qrUrl: payment?.qr_url ?? null,
    deeplinkUrl: payment?.deeplink_url ?? null,
    cancelReason: cancel.cancelReason,
    cancelledBy: cancel.cancelledBy,
    notes: order.notes,
    shippingAddress: buildAddress(order),
    refundAmount: refund ? toNumber(refund.amount) : null,
    refundReason: refund?.reason ?? null,
  };
}

function renderOrderTemplate(
  template: EmailTemplateName,
  data: EmailOrderData,
  brand: EmailBrand,
): EmailTemplate {
  switch (template) {
    case "order-created":
      return orderCreatedEmail(data, brand);
    case "payment-instructions":
      return paymentInstructionsEmail(data, brand);
    case "payment-success":
      return paymentSuccessEmail(data, brand);
    case "payment-failed":
      return paymentFailedEmail(data, brand);
    case "order-cancelled":
      return orderCancelledEmail(data, brand);
    case "order-expired":
      return orderExpiredEmail(data, brand);
    case "order-processing":
      return orderProcessingEmail(data, brand);
    case "order-shipped":
      return orderShippedEmail(data, brand);
    case "order-delivered":
      return orderDeliveredEmail(data, brand);
    case "refund-processed":
      return refundProcessedEmail(data, brand);
    case "payment-reminder":
      return paymentReminderEmail(data, brand);
    case "admin-new-order":
      return adminNewOrderEmail(data, brand);
    case "admin-payment-received":
      return adminPaymentReceivedEmail(data, brand);
    default:
      return orderCreatedEmail(data, brand);
  }
}

async function alreadySent(orderId: number, template: string): Promise<boolean> {
  const existing = await EmailLog.findOne({
    where: {
      order_id: orderId,
      template,
      status: { [Op.in]: ["SENT", "SKIPPED"] },
    },
  });
  return Boolean(existing);
}

/**
 * Kirim email pesanan sekarang juga (dipakai cron / resend manual).
 * Idempoten per `(order_id, template)` kecuali `force`.
 */
export async function sendOrderEmail(
  orderId: number,
  template: EmailTemplateName | string,
  options: { force?: boolean } = {},
): Promise<MailResult> {
  if (!isOrderTemplate(template)) {
    return { ok: false, status: "FAILED", error: `Template tidak dikenal: ${template}` };
  }

  try {
    if (!options.force && (await alreadySent(orderId, template))) {
      return { ok: true, status: "SKIPPED", error: "Email sudah pernah dikirim." };
    }

    const data = await loadOrderData(orderId);
    if (!data) return { ok: false, status: "FAILED", error: "Pesanan tidak ditemukan." };

    const settings = await getStoreSettings();
    const brand = await getEmailBrand();

    let to = data.email;
    if (ADMIN_TEMPLATES.has(template)) {
      if (settings.notify_admin_new_order !== "true") {
        return { ok: true, status: "SKIPPED", error: "Notifikasi admin dimatikan." };
      }
      to = settings.store_email;
    } else if (brand.email) {
      to = data.email || brand.email;
    }

    if (!to) return { ok: false, status: "FAILED", error: "Alamat email penerima kosong." };

    const content = renderOrderTemplate(template, data, brand);

    return await sendMail({
      to,
      subject: content.subject,
      html: content.html,
      text: content.text,
      replyTo: ADMIN_TEMPLATES.has(template) ? brand.email : undefined,
      meta: { orderId, userId: null, template },
    });
  } catch (error) {
    console.error(`[notification] gagal mengirim ${template} untuk order ${orderId}`, error);
    return { ok: false, status: "FAILED", error: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Jadwalkan email pesanan setelah response selesai. Tidak pernah melempar error
 * dan tidak pernah memblokir aksi utama (checkout, webhook, pembatalan).
 */
export function queueOrderEmail(orderId: number, template: EmailTemplateName | string): void {
  const key = `${orderId}:${template}`;
  if (inFlight.has(key)) return;
  inFlight.add(key);

  const run = () => {
    void sendOrderEmail(orderId, template)
      .catch((error) => console.error(`[notification] queue error ${template}`, error))
      .finally(() => inFlight.delete(key));
  };

  try {
    after(run);
  } catch {
    run();
  }
}

/** Notifikasi pesanan baru untuk customer + admin (admin mengikuti setting). */
export function queueNewOrderEmails(orderId: number): void {
  queueOrderEmail(orderId, "order-created");
  queueOrderEmail(orderId, "admin-new-order");
}

/** Notifikasi pembayaran diterima untuk customer + admin. */
export function queuePaymentSuccessEmails(orderId: number): void {
  queueOrderEmail(orderId, "payment-success");
  queueOrderEmail(orderId, "admin-payment-received");
}

export { isOrderTemplate };
