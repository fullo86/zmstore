import { describe, expect, it } from "vitest";
import { Coupon } from "@/models";

type CouponOverrides = {
  discount_type?: "percentage" | "fixed";
  value?: number;
  min_purchase?: number;
  max_discount?: number | null;
};

function makeCoupon(overrides: CouponOverrides = {}) {
  return Coupon.build({
    code: "TEST",
    description: null,
    discount_type: overrides.discount_type ?? "percentage",
    value: overrides.value ?? 20,
    min_purchase: overrides.min_purchase ?? 100_000,
    max_discount: overrides.max_discount ?? null,
    usage_limit: null,
    per_customer_limit: 1,
    starts_at: null,
    expires_at: null,
    used_count: 0,
    is_active: true,
  } as never);
}

describe("Coupon.discountFor", () => {
  it("computes a percentage discount", () => {
    const coupon = makeCoupon({ value: 20 });
    expect(coupon.discountFor(200_000)).toBe(40_000);
  });

  it("returns 0 below the minimum purchase", () => {
    const coupon = makeCoupon({ min_purchase: 100_000 });
    expect(coupon.discountFor(99_999)).toBe(0);
  });

  it("applies the maximum discount cap", () => {
    const coupon = makeCoupon({ value: 20, max_discount: 50_000 });
    expect(coupon.discountFor(400_000)).toBe(50_000);
  });

  it("computes a fixed discount", () => {
    const coupon = makeCoupon({ discount_type: "fixed", value: 25_000 });
    expect(coupon.discountFor(100_000)).toBe(25_000);
  });

  it("never discounts more than the subtotal", () => {
    const coupon = makeCoupon({ discount_type: "fixed", value: 250_000, min_purchase: 0 });
    expect(coupon.discountFor(200_000)).toBe(200_000);
  });

  it("rounds fractional discounts to the nearest rupiah", () => {
    const coupon = makeCoupon({ value: 10, min_purchase: 0 });
    expect(coupon.discountFor(9_995)).toBe(1_000);
  });
});
