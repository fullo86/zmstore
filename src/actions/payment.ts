"use server";

import { revalidatePath } from "next/cache";
import { getOrderForView } from "@/services/order.service";
import { createPaymentForOrder } from "@/services/payment.service";
import { getEnabledPaymentMethods } from "@/services/payment.service";
import { getCurrentUser } from "@/lib/auth";
import type { ActionState } from "@/actions/types";

export async function retryPaymentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu untuk melanjutkan pembayaran." };

  const orderNumber = String(formData.get("order_number") ?? "");
  const methodId = String(formData.get("method_id") ?? "");
  if (!orderNumber || !methodId) return { ok: false, message: "Pilih metode pembayaran." };

  const order = await getOrderForView(orderNumber);
  if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };
  if (order.payment_status === "PAID") return { ok: false, message: "Pesanan sudah dibayar." };

  const payment = await createPaymentForOrder(order, methodId);
  if (!payment.ok) return { ok: false, message: payment.message ?? "Gagal membuat pembayaran." };

  revalidatePath(`/payment/${orderNumber}`);
  return { ok: true, message: "Instruksi pembayaran berhasil dibuat. Halaman akan diperbarui." };
}

export async function listPaymentMethodsAction() {
  return getEnabledPaymentMethods();
}
