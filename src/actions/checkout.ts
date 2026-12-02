"use server";

import { redirect } from "next/navigation";
import { checkoutSchema, formatZodError, formDataToObject } from "@/lib/validations";
import { createOrder } from "@/services/order.service";
import { createPaymentForOrder } from "@/services/payment.service";
import { validateCoupon } from "@/services/coupon.service";
import { getCart } from "@/services/cart.service";
import { getCurrentUser } from "@/lib/auth";
import { hasMidtransConfig } from "@/lib/midtrans";
import { queueNewOrderEmails } from "@/services/notification.service";
import type { ActionState } from "@/actions/types";

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

export async function placeOrderAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu untuk melanjutkan checkout." };

  const raw = formDataToObject(formData);
  raw.shipping_method = field(formData, "shipping_method") || "courier";
  raw.save_address = formData.get("save_address") === "on" || formData.get("save_address") === "true";

  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  if (parsed.data.shipping_method === "courier" && !parsed.data.district_id) {
    return { ok: false, errors: { district_id: "Pilih kecamatan tujuan pengiriman." } };
  }
  if (parsed.data.shipping_method === "courier" && (!parsed.data.courier || !parsed.data.service)) {
    return { ok: false, errors: { courier: "Pilih kurir dan layanan pengiriman." } };
  }

  const result = await createOrder({
    recipient_name: parsed.data.recipient_name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    province_name: parsed.data.province_name || undefined,
    city_name: parsed.data.city_name || undefined,
    district_id: parsed.data.district_id || undefined,
    district_name: parsed.data.district_name || undefined,
    postal_code: parsed.data.postal_code || undefined,
    address: parsed.data.address,
    notes: parsed.data.notes || undefined,
    shipping_method: parsed.data.shipping_method,
    courier: parsed.data.courier || undefined,
    service: parsed.data.service || undefined,
    payment_method: parsed.data.payment_method,
    coupon_code: parsed.data.coupon_code || undefined,
    save_address: parsed.data.save_address,
  });

  if (!result.ok) return { ok: false, message: result.message };

  let paymentError: string | null = null;
  if (hasMidtransConfig()) {
    const payment = await createPaymentForOrder(result.order, result.paymentMethod, undefined, {
      notifyInstructions: false,
    });
    if (!payment.ok) paymentError = payment.message ?? "Gagal membuat transaksi pembayaran.";
  }

  // Dijadwalkan setelah response; order-created memuat instruksi bila pembayaran sudah dibuat.
  queueNewOrderEmails(result.order.id);

  redirect(`/payment/${result.order.order_number}${paymentError ? "?payment_error=1" : ""}`);
}

export async function applyCouponAction(code: string): Promise<ActionState & { discount?: number; couponCode?: string }> {
  const cart = await getCart();
  if (!cart.lines.length) return { ok: false, message: "Keranjang masih kosong." };
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu." };
  const result = await validateCoupon(code, cart.subtotal, user?.id);
  return {
    ok: result.valid,
    message: result.message,
    discount: result.discount,
    couponCode: result.valid ? result.coupon?.code : undefined,
  };
}
