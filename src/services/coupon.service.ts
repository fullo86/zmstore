import "server-only";

import { Op } from "sequelize";
import { Coupon, CouponUsage } from "@/models";
import { toNumber } from "@/lib/utils";

export interface CouponValidation {
  valid: boolean;
  message: string;
  coupon?: Coupon;
  discount: number;
}

export async function validateCoupon(code: string, subtotal: number, userId?: number | null): Promise<CouponValidation> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return { valid: false, message: "Masukkan kode kupon.", discount: 0 };

  const coupon = await Coupon.findOne({ where: { code: normalized } });
  if (!coupon) return { valid: false, message: "Kode kupon tidak ditemukan.", discount: 0 };
  if (!coupon.is_active) return { valid: false, message: "Kupon sudah tidak aktif.", discount: 0 };

  const now = new Date();
  if (coupon.starts_at && new Date(coupon.starts_at) > now) {
    return { valid: false, message: "Kupon belum dapat digunakan.", discount: 0 };
  }
  if (coupon.expires_at && new Date(coupon.expires_at) < now) {
    return { valid: false, message: "Kupon sudah kedaluwarsa.", discount: 0 };
  }
  if (coupon.usage_limit != null && coupon.used_count >= coupon.usage_limit) {
    return { valid: false, message: "Kuota kupon sudah habis.", discount: 0 };
  }
  if (subtotal < toNumber(coupon.min_purchase)) {
    return {
      valid: false,
      message: `Minimum belanja untuk kupon ini adalah Rp ${toNumber(coupon.min_purchase).toLocaleString("id-ID")}.`,
      discount: 0,
    };
  }

  if (userId) {
    const used = await CouponUsage.count({ where: { coupon_id: coupon.id, user_id: userId } });
    if (used >= coupon.per_customer_limit) {
      return { valid: false, message: "Kamu sudah menggunakan kupon ini.", discount: 0 };
    }
  }

  const discount = coupon.discountFor(subtotal);
  return { valid: true, message: "Kupon berhasil diterapkan.", coupon, discount };
}

export async function getActiveCouponsForDisplay() {
  const now = new Date();
  return Coupon.findAll({
    where: {
      is_active: true,
      [Op.and]: [
        { [Op.or]: [{ starts_at: null }, { starts_at: { [Op.lte]: now } }] },
        { [Op.or]: [{ expires_at: null }, { expires_at: { [Op.gte]: now } }] },
      ],
    },
    order: [["created_at", "DESC"]],
  });
}
