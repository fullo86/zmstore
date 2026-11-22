import { describe, expect, it } from "vitest";
import {
  courierName,
  formatNumber,
  formatRupiah,
  generateOrderNumber,
  parseIntSafe,
  slugify,
  toNumber,
  truncate,
} from "@/lib/utils";

describe("formatRupiah", () => {
  it("formats IDR with thousands separators", () => {
    expect(formatRupiah(150000)).toBe("Rp 150.000");
    expect(formatRupiah("1250000")).toBe("Rp 1.250.000");
    expect(formatRupiah(0)).toBe("Rp 0");
  });

  it("rounds fractional rupiah", () => {
    expect(formatRupiah(1999.6)).toBe("Rp 2.000");
  });

  it("handles nullish and invalid input", () => {
    expect(formatRupiah(null)).toBe("Rp 0");
    expect(formatRupiah(undefined)).toBe("Rp 0");
    expect(formatRupiah("bukan angka")).toBe("Rp 0");
  });
});

describe("formatNumber", () => {
  it("formats numbers for Indonesian locale", () => {
    expect(formatNumber(1234567)).toBe("1.234.567");
    expect(formatNumber(null)).toBe("0");
  });
});

describe("toNumber", () => {
  it("coerces numeric strings and falls back on invalid input", () => {
    expect(toNumber("1500")).toBe(1500);
    expect(toNumber("1500.5")).toBe(1500.5);
    expect(toNumber("abc", 42)).toBe(42);
    expect(toNumber(undefined, 7)).toBe(7);
  });
});

describe("parseIntSafe", () => {
  it("parses integers with a fallback", () => {
    expect(parseIntSafe("12", 0)).toBe(12);
    expect(parseIntSafe("12abc", 0)).toBe(12);
    expect(parseIntSafe(undefined, 3)).toBe(3);
  });
});

describe("slugify", () => {
  it("creates URL-safe Indonesian slugs", () => {
    expect(slugify("Kaos Polos — Hitam")).toBe("kaos-polos-hitam");
    expect(slugify("  Kemeja Linen Premium! ")).toBe("kemeja-linen-premium");
  });

  it("strips diacritics", () => {
    expect(slugify("Café Déjà Vu")).toBe("cafe-deja-vu");
  });

  it("does not leave leading or trailing dashes", () => {
    expect(slugify("---Promo---")).toBe("promo");
  });
});

describe("generateOrderNumber", () => {
  it("produces an LMR prefixed order number", () => {
    expect(generateOrderNumber()).toMatch(/^LMR-\d{8}-[A-Z0-9]{6}$/);
  });
});

describe("truncate", () => {
  it("shortens long text with an ellipsis", () => {
    expect(truncate("abcdefghij", 5)).toBe("abcde…");
  });

  it("returns short text unchanged", () => {
    expect(truncate("abc", 5)).toBe("abc");
    expect(truncate(null)).toBe("");
  });
});

describe("courierName", () => {
  it("maps courier codes to display names", () => {
    expect(courierName("jne")).toBe("JNE");
    expect(courierName("sicepat")).toBe("SiCepat");
  });

  it("uppercases unknown codes and handles empty values", () => {
    expect(courierName("whatever")).toBe("WHATEVER");
    expect(courierName(null)).toBe("-");
  });
});
