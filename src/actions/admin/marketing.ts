"use server";

import { revalidatePath } from "next/cache";
import { Op } from "sequelize";
import { Coupon, CouponUsage, Banner, Review } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { couponSchema, bannerSchema, formatZodError, formDataToObject } from "@/lib/validations";
import { recalculateProductRating } from "@/services/product.service";
import type { ActionState } from "@/actions/types";

// ------------------------------------------------------------------ Kupon

export async function saveCouponAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("coupons.manage");
  const id = formData.get("id") ? Number(formData.get("id")) : null;
  const parsed = couponSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  const payload = {
    code: data.code,
    description: data.description || null,
    discount_type: data.discount_type,
    value: data.value,
    min_purchase: data.min_purchase,
    max_discount: data.max_discount ? Number(data.max_discount) : null,
    usage_limit: data.usage_limit ? Number(data.usage_limit) : null,
    per_customer_limit: data.per_customer_limit,
    starts_at: data.starts_at ? new Date(data.starts_at) : null,
    expires_at: data.expires_at ? new Date(data.expires_at) : null,
    is_active: Boolean(data.is_active),
  };

  try {
    const duplicate = await Coupon.findOne({
      where: id ? { code: data.code, id: { [Op.ne]: id } } : { code: data.code },
      attributes: ["id"],
    });
    if (duplicate) return { ok: false, errors: { code: "Kode kupon sudah digunakan." } };

    if (id) {
      const coupon = await Coupon.findByPk(id);
      if (!coupon) return { ok: false, message: "Kupon tidak ditemukan." };
      await coupon.update(payload);
    } else {
      await Coupon.create(payload);
    }

    await logActivity({ user, action: id ? "coupon.update" : "coupon.create", subjectType: "coupon", subjectId: id, description: `${id ? "Memperbarui" : "Membuat"} kupon ${data.code}` });
    revalidatePath("/admin/coupons");
    return { ok: true, message: `Kupon ${id ? "diperbarui" : "dibuat"}.` };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan kupon." };
  }
}

export async function toggleCouponAction(id: number) {
  const user = await requireAdmin("coupons.manage");
  const coupon = await Coupon.findByPk(id);
  if (!coupon) return { ok: false, message: "Kupon tidak ditemukan." };
  await coupon.update({ is_active: !coupon.is_active });
  await logActivity({ user, action: "coupon.status", subjectType: "coupon", subjectId: id, description: `${coupon.is_active ? "Mengaktifkan" : "Menonaktifkan"} kupon ${coupon.code}` });
  revalidatePath("/admin/coupons");
  return { ok: true, message: coupon.is_active ? "Kupon diaktifkan." : "Kupon dinonaktifkan." };
}

export async function deleteCouponAction(id: number) {
  const user = await requireAdmin("coupons.manage");
  const coupon = await Coupon.findByPk(id);
  if (!coupon) return { ok: false, message: "Kupon tidak ditemukan." };
  const used = await CouponUsage.count({ where: { coupon_id: id } });
  if (used > 0) {
    await coupon.update({ is_active: false });
    return { ok: true, message: "Kupon sudah pernah dipakai, jadi dinonaktifkan (tidak dihapus)." };
  }
  await coupon.destroy();
  await logActivity({ user, action: "coupon.delete", subjectType: "coupon", subjectId: id, description: `Menghapus kupon ${coupon.code}` });
  revalidatePath("/admin/coupons");
  return { ok: true, message: "Kupon dihapus." };
}

// ------------------------------------------------------------------ Banner

export async function saveBannerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("banners.manage");
  const id = formData.get("id") ? Number(formData.get("id")) : null;
  const parsed = bannerSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  const payload = {
    title: data.title,
    subtitle: data.subtitle || null,
    description: data.description || null,
    image: data.image,
    mobile_image: data.mobile_image || null,
    cta_text: data.cta_text || null,
    cta_url: data.cta_url || null,
    badge: data.badge || null,
    position: data.position,
    background_color: data.background_color || null,
    display_order: data.display_order,
    is_active: Boolean(data.is_active),
    starts_at: formData.get("starts_at") ? new Date(String(formData.get("starts_at"))) : null,
    expires_at: formData.get("expires_at") ? new Date(String(formData.get("expires_at"))) : null,
  };

  try {
    if (id) {
      const banner = await Banner.findByPk(id);
      if (!banner) return { ok: false, message: "Banner tidak ditemukan." };
      await banner.update(payload);
    } else {
      await Banner.create(payload);
    }
    await logActivity({ user, action: id ? "banner.update" : "banner.create", subjectType: "banner", subjectId: id, description: `${id ? "Memperbarui" : "Membuat"} banner ${data.title}` });
    revalidatePath("/admin/banners");
    revalidatePath("/");
    return { ok: true, message: `Banner ${id ? "diperbarui" : "dibuat"}.` };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan banner." };
  }
}

export async function toggleBannerAction(id: number) {
  const user = await requireAdmin("banners.manage");
  const banner = await Banner.findByPk(id);
  if (!banner) return { ok: false, message: "Banner tidak ditemukan." };
  await banner.update({ is_active: !banner.is_active });
  await logActivity({ user, action: "banner.status", subjectType: "banner", subjectId: id, description: `${banner.is_active ? "Mengaktifkan" : "Menonaktifkan"} banner ${banner.title}` });
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { ok: true, message: banner.is_active ? "Banner diaktifkan." : "Banner dinonaktifkan." };
}

export async function deleteBannerAction(id: number) {
  const user = await requireAdmin("banners.manage");
  const banner = await Banner.findByPk(id);
  if (!banner) return { ok: false, message: "Banner tidak ditemukan." };
  await banner.destroy();
  await logActivity({ user, action: "banner.delete", subjectType: "banner", subjectId: id, description: `Menghapus banner ${banner.title}` });
  revalidatePath("/admin/banners");
  revalidatePath("/");
  return { ok: true, message: "Banner dihapus." };
}

// ------------------------------------------------------------------ Ulasan

export async function moderateReviewAction(id: number, status: "approved" | "rejected") {
  const user = await requireAdmin("reviews.manage");
  const review = await Review.findByPk(id);
  if (!review) return { ok: false, message: "Ulasan tidak ditemukan." };
  const note = String(status === "approved" ? "Disetujui admin" : "Ditolak admin");
  await review.update({ status, admin_note: note });
  await recalculateProductRating(review.product_id);
  await logActivity({ user, action: "review.moderate", subjectType: "review", subjectId: id, description: `Ulasan ${status === "approved" ? "disetujui" : "ditolak"}` });
  revalidatePath("/admin/reviews");
  revalidatePath("/shop");
  return { ok: true, message: status === "approved" ? "Ulasan disetujui." : "Ulasan ditolak." };
}

export async function deleteReviewAction(id: number) {
  const user = await requireAdmin("reviews.manage");
  const review = await Review.findByPk(id);
  if (!review) return { ok: false, message: "Ulasan tidak ditemukan." };
  const productId = review.product_id;
  await review.destroy();
  await recalculateProductRating(productId);
  await logActivity({ user, action: "review.delete", subjectType: "review", subjectId: id, description: "Menghapus ulasan" });
  revalidatePath("/admin/reviews");
  return { ok: true, message: "Ulasan dihapus." };
}
