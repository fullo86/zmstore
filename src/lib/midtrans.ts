import "server-only";

import { createHash } from "node:crypto";
import { env } from "@/lib/env";

const BASE_URL = env.MIDTRANS_IS_PRODUCTION === "true"
  ? "https://api.midtrans.com/v2"
  : "https://api.sandbox.midtrans.com/v2";

export class MidtransError extends Error {
  status: number;
  statusCode?: string;
  raw?: unknown;
  constructor(message: string, status = 500, statusCode?: string, raw?: unknown) {
    super(message);
    this.name = "MidtransError";
    this.status = status;
    this.statusCode = statusCode;
    this.raw = raw;
  }
}

export function hasMidtransConfig(): boolean {
  return Boolean(env.MIDTRANS_SERVER_KEY);
}

function authHeader(): string {
  return `Basic ${Buffer.from(`${env.MIDTRANS_SERVER_KEY}:`).toString("base64")}`;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!hasMidtransConfig()) {
    throw new MidtransError(
      "Midtrans Server Key belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY di environment.",
      503,
      "CONFIG_MISSING",
    );
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: authHeader(),
        ...(init.headers || {}),
      },
      signal: AbortSignal.timeout(25_000),
      cache: "no-store",
    });
  } catch (error) {
    throw new MidtransError(
      "Tidak dapat menghubungi Midtrans. Periksa koneksi server.",
      502,
      "NETWORK_ERROR",
      error,
    );
  }

  const text = await response.text();
  let data: unknown;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!response.ok) {
    const payload = data as { status_message?: string; status_code?: string };
    throw new MidtransError(
      payload.status_message || `Midtrans request gagal (HTTP ${response.status})`,
      response.status,
      payload.status_code,
      data,
    );
  }

  return data as T;
}

export interface MidtransChargeResponse {
  status_code: string;
  status_message: string;
  transaction_id: string;
  order_id: string;
  gross_amount: string;
  payment_type: string;
  transaction_time: string;
  transaction_status: string;
  fraud_status?: string;
  expiry_time?: string;
  va_numbers?: { bank: string; va_number: string }[];
  permata_va_number?: string;
  biller_code?: string;
  bill_key?: string;
  store?: string;
  payment_code?: string;
  qr_string?: string;
  actions?: { name: string; method: string; url: string }[];
  redirect_url?: string;
  status?: string;
  [key: string]: unknown;
}

export async function charge(payload: Record<string, unknown>): Promise<MidtransChargeResponse> {
  return request<MidtransChargeResponse>("/charge", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getTransactionStatus(orderId: string): Promise<MidtransChargeResponse> {
  return request<MidtransChargeResponse>(`/${encodeURIComponent(orderId)}/status`, { method: "GET" });
}

export async function cancelTransaction(orderId: string): Promise<MidtransChargeResponse> {
  return request<MidtransChargeResponse>(`/${encodeURIComponent(orderId)}/cancel`, { method: "POST" });
}

export async function refundTransaction(
  orderId: string,
  body: { refund_amount?: number; refund_key?: string; reason?: string },
): Promise<MidtransChargeResponse> {
  return request<MidtransChargeResponse>(`/${encodeURIComponent(orderId)}/refund`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * Tokenisasi kartu (Midtrans Core API). Data kartu TIDAK pernah disimpan di database.
 * Endpoint: GET /v2/card/register
 */
export async function registerCard(input: {
  card_number: string;
  card_exp_month: string;
  card_exp_year: string;
  card_cvv: string;
}): Promise<{ status_code: string; status_message: string; token_id: string; redirect_url?: string }> {
  if (!hasMidtransConfig()) {
    throw new MidtransError("Midtrans belum dikonfigurasi.", 503, "CONFIG_MISSING");
  }
  const params = new URLSearchParams({
    card_number: input.card_number,
    card_exp_month: input.card_exp_month,
    card_exp_year: input.card_exp_year,
    card_cvv: input.card_cvv,
    client_key: env.MIDTRANS_CLIENT_KEY,
  });
  return request(`/card/register?${params.toString()}`, { method: "GET" });
}

export function verifySignatureKey(input: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  if (!hasMidtransConfig() || !input.signatureKey) return false;
  const expected = createHash("sha512")
    .update(`${input.orderId}${input.statusCode}${input.grossAmount}${env.MIDTRANS_SERVER_KEY}`)
    .digest("hex");
  return timingSafeEqualHex(expected, input.signatureKey);
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export type InternalPaymentStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "CANCELLED" | "REFUNDED";

export function mapTransactionStatus(transactionStatus: string, fraudStatus?: string): InternalPaymentStatus {
  switch (transactionStatus) {
    case "settlement":
      return "PAID";
    case "capture":
      if (fraudStatus === "deny") return "FAILED";
      if (fraudStatus === "challenge") return "PENDING";
      return "PAID";
    case "pending":
      return "PENDING";
    case "deny":
      return "FAILED";
    case "cancel":
      return "CANCELLED";
    case "expire":
      return "EXPIRED";
    case "refund":
    case "partial_refund":
      return "REFUNDED";
    case "failure":
      return "FAILED";
    default:
      return "PENDING";
  }
}

export type PaymentMethodId =
  | "bca_va" | "bni_va" | "bri_va" | "permata_va" | "cimb_va" | "mandiri_bill"
  | "qris" | "gopay" | "shopeepay" | "credit_card" | "indomaret" | "alfamart";

export interface PaymentMethodDefinition {
  id: PaymentMethodId;
  label: string;
  group: string;
  paymentType: "bank_transfer" | "echannel" | "qris" | "gopay" | "shopeepay" | "credit_card" | "cstore";
  bank?: string;
  description: string;
  feeNote?: string;
}

export const PAYMENT_METHODS: PaymentMethodDefinition[] = [
  { id: "bca_va", label: "BCA Virtual Account", group: "Virtual Account", paymentType: "bank_transfer", bank: "bca", description: "Bayar melalui m-BCA atau ATM BCA." },
  { id: "bni_va", label: "BNI Virtual Account", group: "Virtual Account", paymentType: "bank_transfer", bank: "bni", description: "Bayar melalui BNI Mobile Banking atau ATM BNI." },
  { id: "bri_va", label: "BRI Virtual Account", group: "Virtual Account", paymentType: "bank_transfer", bank: "bri", description: "Bayar melalui BRImo atau ATM BRI." },
  { id: "permata_va", label: "Permata Virtual Account", group: "Virtual Account", paymentType: "bank_transfer", bank: "permata", description: "Bayar melalui ATM Permata atau PermataMobile." },
  { id: "cimb_va", label: "CIMB Niaga Virtual Account", group: "Virtual Account", paymentType: "bank_transfer", bank: "cimb", description: "Bayar melalui OCTO Mobile atau ATM CIMB Niaga." },
  { id: "mandiri_bill", label: "Mandiri Bill Payment", group: "Virtual Account", paymentType: "echannel", description: "Bayar melalui Mandiri Online atau ATM Mandiri." },
  { id: "qris", label: "QRIS", group: "QRIS", paymentType: "qris", description: "Scan QR dengan aplikasi bank atau e-wallet apa pun." },
  { id: "gopay", label: "GoPay", group: "E-Wallet", paymentType: "gopay", description: "Bayar dengan saldo GoPay melalui aplikasi Gojek." },
  { id: "shopeepay", label: "ShopeePay", group: "E-Wallet", paymentType: "shopeepay", description: "Bayar dengan saldo ShopeePay." },
  { id: "indomaret", label: "Indomaret", group: "Gerai Retail", paymentType: "cstore", description: "Bayar tunai di gerai Indomaret terdekat." },
  { id: "alfamart", label: "Alfamart", paymentType: "cstore", group: "Gerai Retail", description: "Bayar tunai di gerai Alfamart terdekat." },
  { id: "credit_card", label: "Kartu Kredit / Debit", group: "Kartu", paymentType: "credit_card", description: "Kartu berlogo Visa, Mastercard, JCB, atau Amex." },
];

export function getPaymentMethod(id: string): PaymentMethodDefinition | undefined {
  return PAYMENT_METHODS.find((m) => m.id === id);
}

export function availablePaymentMethods(enabledCsv?: string | null): PaymentMethodDefinition[] {
  if (!enabledCsv) return PAYMENT_METHODS;
  const ids = enabledCsv.split(",").map((s) => s.trim()).filter(Boolean);
  return PAYMENT_METHODS.filter((m) => ids.includes(m.id));
}
