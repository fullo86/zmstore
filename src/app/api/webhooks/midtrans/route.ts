import { NextRequest, NextResponse } from "next/server";
import { handleMidtransNotification, type PaymentNotificationPayload } from "@/services/payment.service";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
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
