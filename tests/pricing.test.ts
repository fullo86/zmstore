import { describe, expect, it } from "vitest";
import { calculateOrderTotals } from "@/lib/pricing";

describe("calculateOrderTotals", () => {
  it("adds shipping and tax to a simple order", () => {
    const totals = calculateOrderTotals({
      subtotal: 500_000,
      shippingCost: 20_000,
      taxPercent: 11,
    });
    expect(totals.discount).toBe(0);
    expect(totals.shippingCost).toBe(20_000);
    expect(totals.tax).toBe(55_000);
    expect(totals.grandTotal).toBe(575_000);
  });

  it("applies the coupon before tax", () => {
    const totals = calculateOrderTotals({
      subtotal: 400_000,
      discount: 40_000,
      shippingCost: 19_000,
      taxPercent: 11,
    });
    // taxable = 360_000, tax = 39_600
    expect(totals.discount).toBe(40_000);
    expect(totals.tax).toBe(39_600);
    expect(totals.grandTotal).toBe(418_600);
  });

  it("never discounts more than the subtotal", () => {
    const totals = calculateOrderTotals({
      subtotal: 100_000,
      discount: 250_000,
      shippingCost: 10_000,
      taxPercent: 11,
    });
    expect(totals.discount).toBe(100_000);
    expect(totals.tax).toBe(0);
    expect(totals.grandTotal).toBe(10_000);
  });

  it("waives shipping when the free-shipping threshold is met", () => {
    const totals = calculateOrderTotals({
      subtotal: 800_000,
      discount: 50_000,
      shippingCost: 25_000,
      freeShippingMin: 750_000,
      shippingMethod: "courier",
    });
    // taxable = 750_000, exactly the threshold
    expect(totals.freeShippingApplied).toBe(true);
    expect(totals.shippingCost).toBe(0);
    expect(totals.grandTotal).toBe(750_000);
  });

  it("keeps shipping below the threshold", () => {
    const totals = calculateOrderTotals({
      subtotal: 800_000,
      discount: 60_000,
      shippingCost: 25_000,
      freeShippingMin: 750_000,
      shippingMethod: "courier",
    });
    expect(totals.freeShippingApplied).toBe(false);
    expect(totals.shippingCost).toBe(25_000);
  });

  it("never applies free shipping to store pickup", () => {
    const totals = calculateOrderTotals({
      subtotal: 1_000_000,
      shippingCost: 0,
      freeShippingMin: 750_000,
      shippingMethod: "pickup",
    });
    expect(totals.freeShippingApplied).toBe(false);
    expect(totals.shippingCost).toBe(0);
  });

  it("treats invalid or negative numbers as zero", () => {
    const totals = calculateOrderTotals({
      subtotal: -100,
      discount: Number.NaN,
      shippingCost: -5_000,
      taxPercent: -11,
    });
    expect(totals.discount).toBe(0);
    expect(totals.shippingCost).toBe(0);
    expect(totals.tax).toBe(0);
    expect(totals.grandTotal).toBe(0);
  });

  it("rounds tax to the nearest rupiah", () => {
    const totals = calculateOrderTotals({ subtotal: 9_995, taxPercent: 11 });
    // 9_995 * 11% = 1_099.45 -> 1_099
    expect(totals.tax).toBe(1_099);
    expect(totals.grandTotal).toBe(11_094);
  });
});
