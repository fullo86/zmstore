"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Op } from "sequelize";
import { Order, OrderItem, UserAddress, User } from "@/models";
import { getCurrentUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import {
  addressSchema, changePasswordSchema, profileSchema, formatZodError, formDataToObject,
} from "@/lib/validations";
import { createAddress, deleteAddress, updateAddress, updateProfile } from "@/services/customer.service";
import type { ActionState } from "@/actions/types";

async function requireCustomer() {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") redirect("/login");
  return user;
}

export async function updateProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireCustomer();
  const parsed = profileSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  await updateProfile(user.id, {
    name: parsed.data.name,
    phone: parsed.data.phone || undefined,
    avatar: parsed.data.avatar || undefined,
  });
  revalidatePath("/account/profile");
  revalidatePath("/account");
  return { ok: true, message: "Profil berhasil diperbarui." };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireCustomer();
  const parsed = changePasswordSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  const record = await User.findByPk(user.id);
  if (!record || !(await verifyPassword(parsed.data.current_password, record.password_hash))) {
    return { ok: false, errors: { current_password: "Password saat ini tidak sesuai." } };
  }
  await record.update({ password_hash: await hashPassword(parsed.data.password) });
  return { ok: true, message: "Password berhasil diubah." };
}

export async function saveAddressAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireCustomer();
  const parsed = addressSchema.safeParse({
    ...formDataToObject(formData),
    is_default: formData.get("is_default") === "on",
  });
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  const id = Number(formData.get("id"));
  if (id) {
    const existing = await UserAddress.findOne({ where: { id, user_id: user.id } });
    if (!existing) return { ok: false, message: "Alamat tidak ditemukan." };
    await updateAddress(user.id, id, parsed.data);
  } else {
    await createAddress(user.id, parsed.data);
  }
  revalidatePath("/account/addresses");
  revalidatePath("/checkout");
  return { ok: true, message: "Alamat berhasil disimpan." };
}

export async function deleteAddressAction(id: number): Promise<ActionState> {
  const user = await requireCustomer();
  await deleteAddress(user.id, id);
  revalidatePath("/account/addresses");
  return { ok: true, message: "Alamat dihapus." };
}

export async function setDefaultAddressAction(id: number): Promise<ActionState> {
  const user = await requireCustomer();
  await UserAddress.update({ is_default: false }, { where: { user_id: user.id } });
  await UserAddress.update({ is_default: true }, { where: { id, user_id: user.id } });
  revalidatePath("/account/addresses");
  return { ok: true, message: "Alamat utama diperbarui." };
}

export async function cancelOrderAction(orderNumber: string): Promise<ActionState> {
  const user = await requireCustomer();
  const order = await Order.findOne({ where: { order_number: orderNumber, user_id: user.id } });
  if (!order) return { ok: false, message: "Pesanan tidak ditemukan." };
  if (order.payment_status === "PAID") return { ok: false, message: "Pesanan sudah dibayar dan tidak dapat dibatalkan sendiri." };
  if (!["PENDING", "PROCESSING"].includes(order.status)) return { ok: false, message: "Pesanan tidak dapat dibatalkan pada tahap ini." };

  const { cancelUnpaidOrder } = await import("@/services/order.service");
  const result = await cancelUnpaidOrder(order.id, "CANCELLED", undefined, {
    actor: "customer",
    changedBy: user.id,
    note: "Dibatalkan oleh pelanggan.",
  });
  revalidatePath(`/order/${orderNumber}`);
  revalidatePath("/account/orders");
  return result.updated ? { ok: true, message: "Pesanan dibatalkan." } : { ok: false, message: "Pesanan tidak dapat dibatalkan." };
}

export async function getReviewableItems(userId: number) {
  return OrderItem.findAll({
    include: [{
      model: Order,
      as: "order",
      where: { user_id: userId, status: { [Op.in]: ["DELIVERED", "COMPLETED"] } },
      attributes: ["order_number", "status"],
    }],
    order: [["created_at", "DESC"]],
    limit: 50,
  });
}
