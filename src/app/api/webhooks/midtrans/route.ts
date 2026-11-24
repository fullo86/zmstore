import { NextRequest, NextResponse } from "next/server";
import { getClientIp, ipRateKey, checkRateLimit } from "@/lib/rate-limit";
import { handleMidtransNotification, type PaymentNotificationPayload } from "@/services/payment.service";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(ipRateKey("webhook:midtrans", ip), 300, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { status_code: "429", status_message: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let payload: PaymentNotificationPayload;
  try {
    payload = (await request.json()) as PaymentNotificationPayload;
  } catch {
    return NextResponse.json({ status_code: "400", status_message: "Invalid JSON" }, { status: 400 });
  }

  const result = await handleMidtransNotification(payload);
  return NextResponse.json(
    { status_code: String(result.status), status_message: result.message },
    { status: result.status },
  );
}
