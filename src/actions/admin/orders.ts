"use server";

import { revalidatePath } from "next/cache";
import { Order, Shipment } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { orderStatusSchema, formatZodError, formDataToObject } from "@/lib/validations";
import { updateOrderStatus, cancelUnpaidOrder } from "@/services/order.service";
import { refundPayment, syncPaymentStatus } from "@/services/payment.service";
import { hasMidtransConfig } from "@/lib/midtrans";
import type { OrderStatus } from "@/models/Order";
import type { ActionState } from "@/actions/types";

export async function updateOrderStatusAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("orders.update");
  const orderId = Number(formData.get("order_id"));
  if (!orderId) return { ok: false, message: "Pesanan tidak valid." };

  const parsed = orderStatusSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  const result = await updateOrderStatus(orderId, data.status as OrderStatus, {
    note: data.note || undefined,
    changedBy: user.id,
    trackingNumber: data.tracking_number || undefined,
    courier: data.courier || undefined,
  });

  if (!result.ok) return { ok: false, message: result.message };

  await logActivity({
    user,
    action: "order.status",
    subjectType: "order",
    subjectId: orderId,
    description: `Mengubah status pesanan #${orderId} menjadi ${data.status}`,
    properties: { note: data.note, tracking: data.tracking_number },
  });

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/account/orders");
  return { ok: true, message: "Status pesanan diperbarui." };
}

export async function cancelOrderAdminAction(orderId: number) {
  const user = await requireAdmin("orders.cancel");
  const order = await Order.findByPk(orderId);
  if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };
  if (order.payment_status === "PAID") {
    return { ok: false, message: "Pesanan sudah dibayar. Proses refund terlebih dahulu." };
  }

  const result = await cancelUnpaidOrder(orderId, "CANCELLED", undefined, {
    actor: "admin",
    changedBy: user.id,
    note: "Dibatalkan oleh admin.",
  });
  if (!result.updated) return { ok: false, message: "Pesanan tidak dapat dibatalkan." };

  await logActivity({ user, action: "order.cancel", subjectType: "order", subjectId: orderId, description: `Membatalkan pesanan ${order.order_number}` });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: "Pesanan dibatalkan dan stok dikembalikan." };
}

export async function verifyPaymentAction(orderId: number) {
  const user = await requireAdmin("payments.view");
  const order = await Order.findByPk(orderId);
  if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };
  if (!hasMidtransConfig()) {
    return { ok: false, message: "Midtrans belum dikonfigurasi. Verifikasi status memerlukan MIDTRANS_SERVER_KEY." };
  }

  const result = await syncPaymentStatus(order);
  await logActivity({
    user,
    action: "payment.sync",
    subjectType: "order",
    subjectId: orderId,
    description: `Sinkronisasi status pembayaran ${order.order_number}`,
    properties: { status: result.status ?? null, ok: result.ok },
  });
  revalidatePath("/admin/payments");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: result.ok, message: result.message };
}

export async function refundAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("payments.view");
  if (!hasMidtransConfig()) {
    return { ok: false, message: "Refund memerlukan konfigurasi Midtrans (MIDTRANS_SERVER_KEY). Tidak ada refund yang dicatat." };
  }

  const paymentId = Number(formData.get("payment_id"));
  const amountRaw = String(formData.get("amount") ?? "").trim();
  const reason = String(formData.get("reason") ?? "").trim();
  if (!paymentId) return { ok: false, message: "Pembayaran tidak valid." };
  if (!reason) return { ok: false, errors: { reason: "Alasan refund wajib diisi." } };

  const result = await refundPayment({
    paymentId,
    amount: amountRaw ? Number(amountRaw) : undefined,
    reason,
  });

  if (!result.ok) return { ok: false, message: result.message };

  await logActivity({ user, action: "payment.refund", subjectType: "payment", subjectId: paymentId, description: `Mengajukan refund: ${reason}`, properties: { amount: amountRaw } });
  revalidatePath("/admin/payments");
  return { ok: true, message: result.message };
}

export async function saveShipmentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("shipping.manage");
  const shipmentId = Number(formData.get("shipment_id"));
  if (!shipmentId) return { ok: false, message: "Data pengiriman tidak valid." };

  const shipment = await Shipment.findByPk(shipmentId);
  if (!shipment) return { ok: false, message: "Data pengiriman tidak ditemukan." };

  const trackingNumber = String(formData.get("tracking_number") ?? "").trim() || null;
  const courier = String(formData.get("courier") ?? "").trim() || shipment.courier;
  const statusRaw = String(formData.get("status") ?? shipment.status);
  const status = ["PENDING", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"].includes(statusRaw)
    ? (statusRaw as "PENDING" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "FAILED")
    : shipment.status;

  await shipment.update({
    tracking_number: trackingNumber,
    courier,
    status,
    shipped_at: status === "IN_TRANSIT" && !shipment.shipped_at ? new Date() : shipment.shipped_at,
    delivered_at: status === "DELIVERED" && !shipment.delivered_at ? new Date() : shipment.delivered_at,
  });

  await logActivity({
    user,
    action: "shipment.update",
    subjectType: "shipment",
    subjectId: shipmentId,
    description: `Memperbarui pengiriman pesanan #${shipment.order_id}`,
    properties: { trackingNumber, status, courier },
  });

  revalidatePath("/admin/shipping");
  revalidatePath(`/admin/orders/${shipment.order_id}`);
  return { ok: true, message: "Data pengiriman diperbarui." };
}
