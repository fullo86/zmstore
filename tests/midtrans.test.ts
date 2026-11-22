import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  hasMidtransConfig,
  mapTransactionStatus,
  verifySignatureKey,
} from "@/lib/midtrans";

const SERVER_KEY = process.env.MIDTRANS_SERVER_KEY as string;

function sign(orderId: string, statusCode: string, grossAmount: string, key = SERVER_KEY) {
  return createHash("sha512")
    .update(`${orderId}${statusCode}${grossAmount}${key}`)
    .digest("hex");
}

describe("Midtrans signature verification", () => {
  it("accepts a signature produced with the server key", () => {
    const input = {
      orderId: "LMR-20260101-ABC123",
      statusCode: "200",
      grossAmount: "150000.00",
      signatureKey: sign("LMR-20260101-ABC123", "200", "150000.00"),
    };
    expect(verifySignatureKey(input)).toBe(true);
  });

  it("rejects a tampered amount", () => {
    const input = {
      orderId: "LMR-20260101-ABC123",
      statusCode: "200",
      grossAmount: "1.00",
      signatureKey: sign("LMR-20260101-ABC123", "200", "150000.00"),
    };
    expect(verifySignatureKey(input)).toBe(false);
  });

  it("rejects a signature made with a different key", () => {
    const input = {
      orderId: "ORDER-1",
      statusCode: "200",
      grossAmount: "10000.00",
      signatureKey: sign("ORDER-1", "200", "10000.00", "wrong-key"),
    };
    expect(verifySignatureKey(input)).toBe(false);
  });

  it("rejects an empty signature", () => {
    expect(
      verifySignatureKey({
        orderId: "ORDER-1",
        statusCode: "200",
        grossAmount: "10000.00",
        signatureKey: "",
      }),
    ).toBe(false);
  });

  it("knows when Midtrans is configured", () => {
    expect(hasMidtransConfig()).toBe(true);
  });
});

describe("mapTransactionStatus", () => {
  it("maps settlement to PAID", () => {
    expect(mapTransactionStatus("settlement")).toBe("PAID");
  });

  it("maps successful capture to PAID", () => {
    expect(mapTransactionStatus("capture", "accept")).toBe("PAID");
  });

  it("treats challenged capture as PENDING", () => {
    expect(mapTransactionStatus("capture", "challenge")).toBe("PENDING");
  });

  it("treats denied fraud capture as FAILED", () => {
    expect(mapTransactionStatus("capture", "deny")).toBe("FAILED");
  });

  it("maps terminal states", () => {
    expect(mapTransactionStatus("pending")).toBe("PENDING");
    expect(mapTransactionStatus("deny")).toBe("FAILED");
    expect(mapTransactionStatus("cancel")).toBe("CANCELLED");
    expect(mapTransactionStatus("expire")).toBe("EXPIRED");
    expect(mapTransactionStatus("refund")).toBe("REFUNDED");
    expect(mapTransactionStatus("partial_refund")).toBe("REFUNDED");
    expect(mapTransactionStatus("failure")).toBe("FAILED");
  });

  it("defaults unknown statuses to PENDING", () => {
    expect(mapTransactionStatus("something_new")).toBe("PENDING");
  });
});
