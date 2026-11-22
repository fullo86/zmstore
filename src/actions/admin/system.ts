"use server";

import { revalidatePath } from "next/cache";
import { Op } from "sequelize";
import { User, Role } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { hashPassword } from "@/lib/password";
import { saveStoreSettings } from "@/lib/settings";
import { settingsSchema, staffSchema, formatZodError, formDataToObject } from "@/lib/validations";
import type { ActionState } from "@/actions/types";

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("settings.manage");
  const parsed = settingsSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  await saveStoreSettings({
    store_name: data.store_name,
    store_tagline: data.store_tagline ?? "",
    store_description: data.store_description ?? "",
    store_email: data.store_email,
    store_phone: data.store_phone ?? "",
    store_address: data.store_address ?? "",
    instagram_url: data.instagram_url ?? "",
    facebook_url: data.facebook_url ?? "",
    tiktok_url: data.tiktok_url ?? "",
    origin_district_id: data.origin_district_id ?? "",
    origin_label: data.origin_label ?? "",
    default_courier: data.default_courier ?? "",
    tax_enabled: data.tax_enabled,
    tax_percent: String(data.tax_percent),
    free_shipping_min: String(data.free_shipping_min),
    enabled_payment_methods: data.enabled_payment_methods ?? "",
    seo_title: data.seo_title ?? "",
    seo_description: data.seo_description ?? "",
    shipping_enabled: formData.get("shipping_enabled") ? "true" : "false",
    payment_enabled: formData.get("payment_enabled") ? "true" : "false",
    cod_enabled: formData.get("cod_enabled") ? "true" : "false",
    maintenance_mode: formData.get("maintenance_mode") ? "true" : "false",
    require_email_verification: formData.get("require_email_verification") ? "true" : "false",
    notify_admin_new_order: formData.get("notify_admin_new_order") ? "true" : "false",
  });

  await logActivity({ user, action: "settings.update", description: "Memperbarui pengaturan toko" });
  revalidatePath("/admin/settings");
  revalidatePath("/");
  return { ok: true, message: "Pengaturan toko disimpan." };
}

export async function saveStaffAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("staff.manage");
  const id = formData.get("id") ? Number(formData.get("id")) : null;
  const parsed = staffSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  const role = await Role.findByPk(data.role_id);
  if (!role) return { ok: false, errors: { role_id: "Role tidak valid." } };
  if (role.name === "CUSTOMER") return { ok: false, errors: { role_id: "Gunakan halaman pelanggan untuk role CUSTOMER." } };

  if (!id && !data.password) return { ok: false, errors: { password: "Password wajib diisi untuk staf baru." } };
  if (data.password && data.password.length < 8) return { ok: false, errors: { password: "Password minimal 8 karakter." } };

  const duplicate = await User.findOne({
    where: id ? { email: data.email, id: { [Op.ne]: id } } : { email: data.email },
    attributes: ["id"],
  });
  if (duplicate) return { ok: false, errors: { email: "Email sudah terdaftar." } };

  try {
    if (id) {
      const staff = await User.findByPk(id);
      if (!staff) return { ok: false, message: "Staf tidak ditemukan." };
      const currentRole = await Role.findByPk(staff.role_id);
      if (currentRole?.name === "SUPER_ADMIN" && role.name !== "SUPER_ADMIN" && staff.id === user.id) {
        return { ok: false, message: "Anda tidak dapat menurunkan role akun sendiri." };
      }
      await staff.update({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        role_id: data.role_id,
        status: data.status,
        ...(data.password ? { password_hash: await hashPassword(data.password) } : {}),
      });
    } else {
      await User.create({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        role_id: data.role_id,
        status: data.status,
        password_hash: await hashPassword(data.password!),
        email_verified_at: new Date(),
      });
    }

    await logActivity({ user, action: id ? "staff.update" : "staff.create", subjectType: "user", subjectId: id, description: `${id ? "Memperbarui" : "Menambah"} staf ${data.email}` });
    revalidatePath("/admin/staff");
    return { ok: true, message: `Staf ${id ? "diperbarui" : "dibuat"}.` };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan staf." };
  }
}

export async function toggleStaffStatusAction(id: number) {
  const user = await requireAdmin("staff.manage");
  if (id === user.id) return { ok: false, message: "Anda tidak dapat menonaktifkan akun sendiri." };
  const staff = await User.findByPk(id);
  if (!staff) return { ok: false, message: "Staf tidak ditemukan." };
  const next = staff.status === "active" ? "inactive" : "active";
  await staff.update({ status: next });
  await logActivity({ user, action: "staff.status", subjectType: "user", subjectId: id, description: `Mengubah status staf ${staff.email} menjadi ${next}` });
  revalidatePath("/admin/staff");
  return { ok: true, message: next === "active" ? "Staf diaktifkan." : "Staf dinonaktifkan." };
}

export async function deleteStaffAction(id: number) {
  const user = await requireAdmin("staff.manage");
  if (id === user.id) return { ok: false, message: "Anda tidak dapat menghapus akun sendiri." };
  const staff = await User.findByPk(id, { include: [{ model: Role, as: "role", attributes: ["name"] }] });
  if (!staff) return { ok: false, message: "Staf tidak ditemukan." };
  if (staff.role?.name === "SUPER_ADMIN") return { ok: false, message: "Akun SUPER_ADMIN tidak dapat dihapus." };
  await staff.update({ status: "inactive" });
  await logActivity({ user, action: "staff.deactivate", subjectType: "user", subjectId: id, description: `Menonaktifkan staf ${staff.email}` });
  revalidatePath("/admin/staff");
  return { ok: true, message: "Staf dinonaktifkan (riwayat tetap tersimpan)." };
}

export async function toggleCustomerStatusAction(id: number) {
  const user = await requireAdmin("customers.view");
  const customer = await User.findOne({ where: { id, role_id: 4 } });
  if (!customer) return { ok: false, message: "Pelanggan tidak ditemukan." };
  const next = customer.status === "banned" ? "active" : "banned";
  await customer.update({ status: next });
  await logActivity({ user, action: "customer.status", subjectType: "user", subjectId: id, description: `${next === "banned" ? "Memblokir" : "Mengaktifkan"} pelanggan ${customer.email}` });
  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${id}`);
  return { ok: true, message: next === "banned" ? "Pelanggan diblokir." : "Pelanggan diaktifkan kembali." };
}
