import "server-only";

import { Op } from "sequelize";
import { sequelize, Order, Payment, PaymentNotification, Refund } from "@/models";
import {
  MidtransError, availablePaymentMethods, charge, getPaymentMethod, getTransactionStatus,
  hasMidtransConfig, mapTransactionStatus, refundTransaction, verifySignatureKey,
  type InternalPaymentStatus, type MidtransChargeResponse, type PaymentMethodDefinition,
} from "@/lib/midtrans";
import { getStoreSettings } from "@/lib/settings";
import { markOrderPaid, cancelUnpaidOrder } from "@/services/order.service";
import { queueOrderEmail, queuePaymentSuccessEmails, sendOrderEmail } from "@/services/notification.service";
import { toNumber } from "@/lib/utils";

export interface PaymentNotificationPayload {
  order_id: string;
  status_code: string;
  gross_amount: string;
  signature_key: string;
  transaction_status: string;
  transaction_id?: string;
  payment_type?: string;
  fraud_status?: string;
  status_message?: string;
  va_numbers?: { bank: string; va_number: string }[];
  permata_va_number?: string;
  biller_code?: string;
  bill_key?: string;
  store?: string;
  payment_code?: string;
  qr_string?: string;
  [key: string]: unknown;
}

export async function getEnabledPaymentMethods(): Promise<{
  methods: PaymentMethodDefinition[];
  configured: boolean;
  enabled: boolean;
}> {
  const settings = await getStoreSettings();
  const raw = (settings as unknown as Record<string, string>).enabled_payment_methods;
  return {
    methods: availablePaymentMethods(raw),
    configured: hasMidtransConfig(),
    enabled: settings.payment_enabled !== "false",
  };
}

function appUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

function queuePaymentStatusEmail(orderId: number, status: InternalPaymentStatus) {
  if (status === "PAID") {
    queuePaymentSuccessEmails(orderId);
    return;
  }
  if (status === "FAILED") {
    queueOrderEmail(orderId, "payment-failed");
    return;
  }
  if (status === "EXPIRED") {
    queueOrderEmail(orderId, "order-expired");
    return;
  }
  if (status === "CANCELLED") {
    queueOrderEmail(orderId, "order-cancelled");
    return;
  }
  if (status === "REFUNDED") {
    queueOrderEmail(orderId, "refund-processed");
  }
}

function buildChargePayload(
  order: Order,
  providerOrderId: string,
  method: PaymentMethodDefinition,
  cardToken?: string,
): Record<string, unknown> {
  const amount = Math.round(toNumber(order.grand_total));
  const nameParts = order.customer_name.trim().split(" ");
  const firstName = nameParts[0] || "Customer";
  const lastName = nameParts.slice(1).join(" ") || undefined;

  const payload: Record<string, unknown> = {
    payment_type: method.paymentType,
    transaction_details: {
      order_id: providerOrderId,
      gross_amount: amount,
    },
    customer_details: {
      first_name: firstName,
      ...(lastName ? { last_name: lastName } : {}),
      email: order.customer_email,
      phone: order.customer_phone,
    },
    item_details: [
      {
        id: `ORDER-${order.id}`,
        price: amount,
        quantity: 1,
        name: `Pesanan ${order.order_number}`.slice(0, 50),
      },
    ],
  };

  switch (method.paymentType) {
    case "bank_transfer":
      payload.bank_transfer = { bank: method.bank };
      break;
    case "echannel":
      payload.echannel = {
        bill_info1: "Pembayaran pesanan",
        bill_info2: "ZMSTORE",
      };
      break;
    case "qris":
      payload.qris = { acquirer: "gopay" };
      break;
    case "gopay":
      payload.gopay = {
        enable_callback: true,
        callback_url: `${appUrl()}/payment/${order.order_number}`,
      };
      break;
    case "shopeepay":
      payload.shopeepay = {
        callback_url: `${appUrl()}/payment/${order.order_number}`,
      };
      break;
    case "cstore":
      payload.cstore = {
        store: method.id === "alfamart" ? "alfamart" : "indomaret",
        message: "Pembayaran pesanan ZMSTORE",
      };
      break;
    case "credit_card":
      if (!cardToken) {
        throw new MidtransError("Token kartu tidak ditemukan. Isi form kartu terlebih dahulu.", 400, "CARD_TOKEN_MISSING");
      }
      payload.credit_card = {
        token_id: cardToken,
        authentication: true,
        save_card: false,
      };
      break;
  }

  return payload;
}

export interface CreatePaymentResult {
  ok: boolean;
  message?: string;
  payment?: Payment;
  reused?: boolean;
}

export async function createPaymentForOrder(
  order: Order,
  methodId: string,
  cardToken?: string,
  options: { notifyInstructions?: boolean } = {},
): Promise<CreatePaymentResult> {
  if (!hasMidtransConfig()) {
    return {
      ok: false,
      message: "Pembayaran Midtrans belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY dan MIDTRANS_CLIENT_KEY di .env.",
    };
  }
  if (order.payment_status === "PAID") return { ok: false, message: "Pesanan sudah dibayar." };
  if (["CANCELLED", "COMPLETED"].includes(order.status)) {
    return { ok: false, message: "Pesanan tidak dapat dibayar lagi." };
  }

  const method = getPaymentMethod(methodId);
  if (!method) return { ok: false, message: "Metode pembayaran tidak dikenali." };

  const existing = await Payment.findOne({
    where: { order_id: order.id, status: "PENDING", payment_type: method.paymentType },
    order: [["created_at", "DESC"]],
  });
  if (existing && existing.expiry_time && new Date(existing.expiry_time) > new Date()) {
    return { ok: true, payment: existing, reused: true };
  }
  if (existing && !existing.expiry_time) {
    return { ok: true, payment: existing, reused: true };
  }
  if (existing && existing.expiry_time && new Date(existing.expiry_time) <= new Date()) {
    await existing.update({ status: "EXPIRED" });
  }

  const attempt = (await Payment.count({ where: { order_id: order.id } })) + 1;
  const providerOrderId = `${order.order_number}-P${attempt}`;

  try {
    const response = await charge(buildChargePayload(order, providerOrderId, method, cardToken));
    const payment = await persistChargeResponse(order, response, providerOrderId, method);

    if (payment.status === "PAID") {
      await markOrderPaid(order.id);
    } else {
      await order.update({ payment_status: "PENDING", expires_at: payment.expiry_time ?? order.expires_at });
      if (options.notifyInstructions !== false) {
        queueOrderEmail(order.id, "payment-instructions");
      }
    }

    return { ok: true, payment };
  } catch (error) {
    if (error instanceof MidtransError) {
      return { ok: false, message: error.message };
    }
    console.error("[createPaymentForOrder]", error);
    return { ok: false, message: "Gagal membuat transaksi pembayaran." };
  }
}

function parseExpiry(value: unknown): Date | null {
  if (!value || typeof value !== "string") return null;
  // Midtrans mengirim "2026-11-21 10:00:00" (WIB). Tambahkan offset +07:00.
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const withOffset = /[+-]\d{2}:\d{2}$|Z$/.test(normalized) ? normalized : `${normalized}+07:00`;
  const date = new Date(withOffset);
  return Number.isNaN(date.getTime()) ? null : date;
}

function findAction(response: MidtransChargeResponse, name: string): string | null {
  const action = response.actions?.find((a) => a.name === name);
  return action?.url ?? null;
}

async function persistChargeResponse(
  order: Order,
  response: MidtransChargeResponse,
  providerOrderId: string,
  method: PaymentMethodDefinition,
): Promise<Payment> {
  const status = mapTransactionStatus(response.transaction_status, response.fraud_status);
  const va = response.va_numbers?.[0];
  const bank = va?.bank ?? response.permata_va_number ? (va?.bank ?? "permata") : method.bank ?? null;

  return Payment.create({
    order_id: order.id,
    provider: "midtrans",
    payment_type: response.payment_type ?? method.paymentType,
    method_label: method.label,
    bank,
    va_number: va?.va_number ?? response.permata_va_number ?? null,
    bill_key: response.bill_key ?? null,
    biller_code: response.biller_code ?? null,
    store: response.store ?? (method.paymentType === "cstore" ? method.id : null),
    payment_code: response.payment_code ?? null,
    qr_string: response.qr_string ?? null,
    qr_url: findAction(response, "generate-qr-code"),
    deeplink_url: findAction(response, "deeplink-redirect") ?? response.redirect_url ?? null,
    provider_order_id: providerOrderId,
    transaction_id: response.transaction_id ?? null,
    transaction_status: response.transaction_status ?? null,
    status,
    gross_amount: toNumber(response.gross_amount ?? order.grand_total),
    fraud_status: response.fraud_status ?? null,
    expiry_time: parseExpiry(response.expiry_time),
    paid_at: status === "PAID" ? new Date() : null,
    raw_response: response as unknown as Record<string, unknown>,
  });
}

// ------------------------------------------------------------------ Webhook

export interface NotificationResult {
  ok: boolean;
  status: number;
  message: string;
  duplicate?: boolean;
}

export async function handleMidtransNotification(payload: PaymentNotificationPayload): Promise<NotificationResult> {
  const required = ["order_id", "status_code", "gross_amount", "signature_key", "transaction_status"];
  for (const key of required) {
    if (!payload[key]) return { ok: false, status: 400, message: `Field ${key} wajib ada.` };
  }

  const signatureValid = verifySignatureKey({
    orderId: String(payload.order_id),
    statusCode: String(payload.status_code),
    grossAmount: String(payload.gross_amount),
    signatureKey: String(payload.signature_key),
  });
  if (!signatureValid) {
    return { ok: false, status: 401, message: "Signature key tidak valid." };
  }

  const payment = await Payment.findOne({
    where: { provider_order_id: String(payload.order_id) },
    include: [{ model: Order, as: "order" }],
  });

  if (!payment || !payment.order) {
    await PaymentNotification.create({
      payment_id: null,
      order_id: String(payload.order_id),
      transaction_id: payload.transaction_id ?? null,
      transaction_status: payload.transaction_status ?? null,
      status_code: String(payload.status_code),
      gross_amount: toNumber(payload.gross_amount),
      signature_key: String(payload.signature_key),
      raw_body: payload as unknown as Record<string, unknown>,
      is_processed: false,
      note: "Payment tidak ditemukan untuk order_id ini.",
    });
    return { ok: false, status: 404, message: "Transaksi tidak ditemukan." };
  }

  const incomingAmount = toNumber(payload.gross_amount);
  if (Math.abs(incomingAmount - toNumber(payment.gross_amount)) > 0.01) {
    await logNotification(payment, payload, false, "Nominal tidak sesuai.");
    return { ok: false, status: 400, message: "Nominal pembayaran tidak sesuai." };
  }
  if (Math.abs(incomingAmount - toNumber(payment.order.grand_total)) > 0.01) {
    await logNotification(payment, payload, false, "Nominal tidak sesuai dengan total pesanan.");
    return { ok: false, status: 400, message: "Nominal tidak sesuai dengan total pesanan." };
  }

  const duplicate = await PaymentNotification.findOne({
    where: {
      payment_id: payment.id,
      transaction_id: payload.transaction_id ?? null,
      transaction_status: payload.transaction_status,
      is_processed: true,
    },
  });
  if (duplicate) return { ok: true, status: 200, message: "Notifikasi sudah diproses.", duplicate: true };

  try {
    const outcome = await sequelize.transaction(async (t) => {
      const lockedPayment = await Payment.findByPk(payment.id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!lockedPayment) throw new Error("Payment hilang saat transaksi.");
      const lockedOrder = await Order.findByPk(lockedPayment.order_id, { transaction: t, lock: t.LOCK.UPDATE });
      if (!lockedOrder) throw new Error("Order hilang saat transaksi.");

      const notification = await PaymentNotification.create({
        payment_id: lockedPayment.id,
        order_id: lockedOrder.order_number,
        transaction_id: payload.transaction_id ?? null,
        transaction_status: payload.transaction_status,
        status_code: String(payload.status_code),
        gross_amount: incomingAmount,
        signature_key: String(payload.signature_key),
        raw_body: payload as unknown as Record<string, unknown>,
        is_processed: false,
      }, { transaction: t });

      const newStatus = mapTransactionStatus(payload.transaction_status, payload.fraud_status);
      const va = payload.va_numbers?.[0];
      await lockedPayment.update({
        transaction_id: payload.transaction_id ?? lockedPayment.transaction_id,
        transaction_status: payload.transaction_status,
        fraud_status: payload.fraud_status ?? lockedPayment.fraud_status,
        status: newStatus,
        va_number: va?.va_number ?? payload.permata_va_number ?? lockedPayment.va_number,
        bank: va?.bank ?? lockedPayment.bank,
        biller_code: payload.biller_code ?? lockedPayment.biller_code,
        bill_key: payload.bill_key ?? lockedPayment.bill_key,
        store: payload.store ?? lockedPayment.store,
        payment_code: payload.payment_code ?? lockedPayment.payment_code,
        qr_string: payload.qr_string ?? lockedPayment.qr_string,
        paid_at: newStatus === "PAID" ? (lockedPayment.paid_at ?? new Date()) : lockedPayment.paid_at,
        raw_response: payload as unknown as Record<string, unknown>,
      }, { transaction: t });

      let updated = false;
      if (newStatus === "PAID") {
        const paid = await markOrderPaid(lockedOrder.id, t);
        updated = paid.updated;
      } else if (["FAILED", "EXPIRED", "CANCELLED"].includes(newStatus)) {
        const cancelled = await cancelUnpaidOrder(lockedOrder.id, newStatus as "FAILED" | "EXPIRED" | "CANCELLED", t);
        updated = cancelled.updated;
      } else if (newStatus === "REFUNDED") {
        await lockedOrder.update({ payment_status: "REFUNDED" }, { transaction: t });
        updated = true;
      }

      await notification.update({
        is_processed: true,
        processed_at: new Date(),
        note: `Status pembayaran: ${newStatus}`,
      }, { transaction: t });

      return { orderId: lockedOrder.id, newStatus, updated };
    });

    // Email hanya dijadwalkan setelah transaksi commit dan hanya bila status berubah.
    if (outcome.updated) queuePaymentStatusEmail(outcome.orderId, outcome.newStatus);

    return { ok: true, status: 200, message: "Notifikasi berhasil diproses." };
  } catch (error) {
    console.error("[handleMidtransNotification]", error);
    return { ok: false, status: 500, message: "Gagal memproses notifikasi." };
  }
}

async function logNotification(
  payment: Payment,
  payload: PaymentNotificationPayload,
  processed: boolean,
  note: string,
) {
  await PaymentNotification.create({
    payment_id: payment.id,
    order_id: payment.provider_order_id ?? String(payload.order_id),
    transaction_id: payload.transaction_id ?? null,
    transaction_status: payload.transaction_status ?? null,
    status_code: String(payload.status_code),
    gross_amount: toNumber(payload.gross_amount),
    signature_key: String(payload.signature_key),
    raw_body: payload as unknown as Record<string, unknown>,
    is_processed: processed,
    processed_at: processed ? new Date() : null,
    note,
  });
}

// -------------------------------------------------------------- Status sync

export async function syncPaymentStatus(order: Order): Promise<{ ok: boolean; message: string; status?: InternalPaymentStatus }> {
  if (!hasMidtransConfig()) return { ok: false, message: "Midtrans belum dikonfigurasi." };

  const payment = await Payment.findOne({
    where: { order_id: order.id },
    order: [["created_at", "DESC"]],
  });
  if (!payment?.provider_order_id) return { ok: false, message: "Belum ada transaksi pembayaran untuk pesanan ini." };

  try {
    const response = await getTransactionStatus(payment.provider_order_id);
    if (String(response.order_id) !== payment.provider_order_id) {
      return { ok: false, message: "Order ID dari Midtrans tidak cocok." };
    }
    if (Math.abs(toNumber(response.gross_amount) - toNumber(payment.gross_amount)) > 0.01) {
      return { ok: false, message: "Nominal dari Midtrans tidak cocok." };
    }

    const newStatus = mapTransactionStatus(response.transaction_status, response.fraud_status);
    await applyStatusFromProvider(order.id, payment.id, response, newStatus);
    return { ok: true, message: "Status pembayaran diperbarui.", status: newStatus };
  } catch (error) {
    if (error instanceof MidtransError) return { ok: false, message: error.message };
    console.error("[syncPaymentStatus]", error);
    return { ok: false, message: "Gagal mengecek status pembayaran." };
  }
}

async function applyStatusFromProvider(
  orderId: number,
  paymentId: number,
  response: MidtransChargeResponse,
  status: InternalPaymentStatus,
) {
  const outcome = await sequelize.transaction(async (t) => {
    const payment = await Payment.findByPk(paymentId, { transaction: t, lock: t.LOCK.UPDATE });
    const order = await Order.findByPk(orderId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!payment || !order) return { updated: false, orderId };

    const va = response.va_numbers?.[0];
    await payment.update({
      transaction_id: response.transaction_id ?? payment.transaction_id,
      transaction_status: response.transaction_status,
      fraud_status: response.fraud_status ?? payment.fraud_status,
      status,
      va_number: va?.va_number ?? response.permata_va_number ?? payment.va_number,
      bank: va?.bank ?? payment.bank,
      biller_code: response.biller_code ?? payment.biller_code,
      bill_key: response.bill_key ?? payment.bill_key,
      store: response.store ?? payment.store,
      payment_code: response.payment_code ?? payment.payment_code,
      qr_string: response.qr_string ?? payment.qr_string,
      paid_at: status === "PAID" ? (payment.paid_at ?? new Date()) : payment.paid_at,
      raw_response: response as unknown as Record<string, unknown>,
    }, { transaction: t });

    let updated = false;
    if (status === "PAID") {
      const paid = await markOrderPaid(order.id, t);
      updated = paid.updated;
    } else if (["FAILED", "EXPIRED", "CANCELLED"].includes(status)) {
      const cancelled = await cancelUnpaidOrder(order.id, status as "FAILED" | "EXPIRED" | "CANCELLED", t);
      updated = cancelled.updated;
    } else if (status === "REFUNDED") {
      await order.update({ payment_status: "REFUNDED" }, { transaction: t });
      updated = true;
    }

    return { updated, orderId: order.id };
  });

  if (outcome.updated) queuePaymentStatusEmail(outcome.orderId, status);
}

export async function expireStalePayments() {  const now = new Date();
  const stale = await Payment.findAll({
    where: {
      status: "PENDING",
      expiry_time: { [Op.lt]: now },
    },
    include: [{ model: Order, as: "order" }],
    limit: 100,
  });

  let expired = 0;
  for (const payment of stale) {
    if (!payment.order) continue;
    if (hasMidtransConfig()) {
      const result = await syncPaymentStatus(payment.order);
      if (result.ok) continue;
    }
    await sequelize.transaction(async (t) => {
      await payment.update({ status: "EXPIRED" }, { transaction: t });
      await cancelUnpaidOrder(payment.order_id, "EXPIRED", t);
    });
    queueOrderEmail(payment.order_id, "order-expired");
    expired += 1;
  }
  return { checked: stale.length, expired };
}

/**
 * Kirim pengingat pembayaran untuk order PENDING yang akan kedaluwarsa
 * dalam `windowHours` jam ke depan. Idempoten lewat `email_logs`.
 */
export async function sendPaymentReminders(windowHours = 3) {
  const now = new Date();
  const until = new Date(now.getTime() + windowHours * 3_600_000);

  const orders = await Order.findAll({
    where: {
      status: "PENDING",
      payment_status: { [Op.in]: ["UNPAID", "PENDING"] },
      expires_at: { [Op.gt]: now, [Op.lte]: until },
    },
    order: [["expires_at", "ASC"]],
    limit: 100,
  });

  let sent = 0;
  let skipped = 0;
  let failed = 0;
  for (const order of orders) {
    const result = await sendOrderEmail(order.id, "payment-reminder");
    if (result.status === "SENT") sent += 1;
    else if (result.status === "FAILED") failed += 1;
    else skipped += 1;
  }

  return { checked: orders.length, sent, skipped, failed };
}

// ------------------------------------------------------------------ Refund

export async function refundPayment(input: {
  paymentId: number;
  amount?: number;
  reason: string;
}) {
  const payment = await Payment.findByPk(input.paymentId, { include: [{ model: Order, as: "order" }] });
  if (!payment || !payment.order) return { ok: false, message: "Pembayaran tidak ditemukan." };
  if (payment.status !== "PAID") return { ok: false, message: "Hanya pembayaran PAID yang dapat direfund." };
  if (!payment.provider_order_id) return { ok: false, message: "Provider order ID tidak tersedia." };

  const amount = Math.round(input.amount ?? toNumber(payment.gross_amount));
  if (amount <= 0 || amount > toNumber(payment.gross_amount)) {
    return { ok: false, message: "Nominal refund tidak valid." };
  }

  try {
    let response: MidtransChargeResponse | null = null;
    if (hasMidtransConfig()) {
      response = await refundTransaction(payment.provider_order_id, {
        refund_amount: amount,
        reason: input.reason,
      });
    }

    await sequelize.transaction(async (t) => {
      await Refund.create({
        payment_id: payment.id,
        order_id: payment.order_id,
        amount,
        reason: input.reason,
        status: "REQUESTED",
        midtrans_refund_id: (response?.refund_id as string) ?? null,
        raw_response: (response as unknown as Record<string, unknown>) ?? null,
      }, { transaction: t });
      await payment.update({ status: "REFUNDED" }, { transaction: t });
      await payment.order!.update({ payment_status: "REFUNDED" }, { transaction: t });
    });

    queueOrderEmail(payment.order_id, "refund-processed");

    return { ok: true, message: "Refund berhasil diajukan." };
  } catch (error) {
    if (error instanceof MidtransError) return { ok: false, message: error.message };
    console.error("[refundPayment]", error);
    return { ok: false, message: "Gagal mengajukan refund." };
  }
}
