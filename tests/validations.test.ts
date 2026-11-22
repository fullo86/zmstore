import { describe, expect, it } from "vitest";
import {
  checkoutSchema,
  loginSchema,
  productSchema,
  registerSchema,
  reviewSchema,
} from "@/lib/validations";

describe("registerSchema", () => {
  const valid = {
    name: "Sari Dewi",
    email: "  Sari@Example.COM ",
    phone: "081234567890",
    password: "Rahasia123",
    confirm_password: "Rahasia123",
  };

  it("accepts a valid registration and normalises the email", () => {
    const result = registerSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.email).toBe("sari@example.com");
  });

  it("rejects mismatched password confirmation", () => {
    const result = registerSchema.safeParse({ ...valid, confirm_password: "Beda12345" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("confirm_password"))).toBe(true);
    }
  });

  it("rejects a password without a number", () => {
    const result = registerSchema.safeParse({
      ...valid,
      password: "TanpaAngka",
      confirm_password: "TanpaAngka",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid phone number", () => {
    const result = registerSchema.safeParse({ ...valid, phone: "abc" });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("requires a valid email and non-empty password", () => {
    expect(loginSchema.safeParse({ email: "user@example.com", password: "x" }).success).toBe(true);
    expect(loginSchema.safeParse({ email: "not-an-email", password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "user@example.com", password: "" }).success).toBe(false);
  });
});

describe("checkoutSchema", () => {
  const base = {
    recipient_name: "Sari Dewi",
    email: "sari@example.com",
    phone: "081234567890",
    address: "Jl. Merdeka No. 10, Jakarta Pusat",
    payment_method: "bca_va",
  };

  it("defaults shipping to courier", () => {
    const result = checkoutSchema.safeParse(base);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.shipping_method).toBe("courier");
  });

  it("accepts store pickup", () => {
    const result = checkoutSchema.safeParse({ ...base, shipping_method: "pickup" });
    expect(result.success).toBe(true);
  });

  it("rejects a too-short address", () => {
    expect(checkoutSchema.safeParse({ ...base, address: "Jl. A" }).success).toBe(false);
  });

  it("requires a payment method", () => {
    expect(checkoutSchema.safeParse({ ...base, payment_method: undefined }).success).toBe(false);
  });
});

describe("productSchema", () => {
  const base = {
    name: "Kemeja Linen",
    sku: "LMR-KMJ-001",
    category_id: "3",
    price: "250000",
    weight: "300",
    stock: "12",
  };

  it("coerces numeric fields from form data", () => {
    const result = productSchema.safeParse(base);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.category_id).toBe(3);
      expect(result.data.price).toBe(250000);
      expect(result.data.status).toBe("active");
    }
  });

  it("rejects a negative price", () => {
    expect(productSchema.safeParse({ ...base, price: "-1" }).success).toBe(false);
  });

  it("rejects an invalid status", () => {
    expect(productSchema.safeParse({ ...base, status: "published" }).success).toBe(false);
  });
});

describe("reviewSchema", () => {
  const base = { product_id: "1", order_item_id: "2", comment: "Bagus sekali" };

  it("accepts ratings between 1 and 5 only", () => {
    expect(reviewSchema.safeParse({ ...base, rating: "5" }).success).toBe(true);
    expect(reviewSchema.safeParse({ ...base, rating: "0" }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...base, rating: "6" }).success).toBe(false);
  });

  it("requires a meaningful comment", () => {
    expect(reviewSchema.safeParse({ ...base, rating: "5", comment: "ok" }).success).toBe(false);
  });
});
