/**
 * Pure checkout pricing math.
 *
 * Extracted from `order.service` so the money rules can be unit-tested without a
 * database. The server remains the single source of truth: these values are always
 * recomputed from database prices, never trusted from the client.
 */

export interface OrderTotalsInput {
  /** Sum of (unit price × quantity), already verified against the database. */
  subtotal: number;
  /** Coupon discount in rupiah; clamped to the subtotal. */
  discount?: number;
  /** Courier cost quoted by RajaOngkir or the pickup cost (0). */
  shippingCost?: number;
  /** Tax percentage, e.g. 11 for 11%. Ignored when 0. */
  taxPercent?: number;
  /** Minimum spend (after discount) for free shipping; 0 disables the rule. */
  freeShippingMin?: number;
  /** `pickup` never qualifies for free-shipping rules. */
  shippingMethod?: "courier" | "pickup";
}

export interface OrderTotals {
  /** Coupon discount actually applied (0..subtotal). */
  discount: number;
  /** Shipping cost after any free-shipping rule. */
  shippingCost: number;
  /** Rounded tax in rupiah. */
  tax: number;
  /** Final amount charged to the customer (never negative). */
  grandTotal: number;
  /** Whether the free-shipping threshold was met. */
  freeShippingApplied: boolean;
}

function money(value: number | undefined): number {
  return Number.isFinite(value) ? Math.max(0, Number(value)) : 0;
}

export function calculateOrderTotals(input: OrderTotalsInput): OrderTotals {
  const subtotal = money(input.subtotal);
  const discount = Math.min(money(input.discount), subtotal);
  const baseShipping = money(input.shippingCost);
  const taxable = Math.max(0, subtotal - discount);
  const taxPercent = money(input.taxPercent);
  const freeShippingMin = money(input.freeShippingMin);

  const freeShippingApplied =
    input.shippingMethod !== "pickup" &&
    freeShippingMin > 0 &&
    taxable >= freeShippingMin;

  const shippingCost = freeShippingApplied ? 0 : baseShipping;
  const tax = taxPercent > 0 ? Math.round((taxable * taxPercent) / 100) : 0;
  const grandTotal = Math.max(0, taxable + shippingCost + tax);

  return { discount, shippingCost, tax, grandTotal, freeShippingApplied };
}
