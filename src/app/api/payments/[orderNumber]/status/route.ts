import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp, ipRateKey } from "@/lib/rate-limit";
import { getLatestPayment, getOrderForView } from "@/services/order.service";
import { syncPaymentStatus } from "@/services/payment.service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(ipRateKey("payment-status", ip), 120, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const { orderNumber } = await params;
  const order = await getOrderForView(orderNumber);
  if (!order) return NextResponse.json({ error: "Pesanan tidak ditemukan." }, { status: 404 });

  const payment = await getLatestPayment(order.id);

  if (order.payment_status !== "PAID" && payment?.status === "PENDING") {
    await syncPaymentStatus(order);
  }

  const freshOrder = await getOrderForView(orderNumber);
  const freshPayment = freshOrder ? await getLatestPayment(freshOrder.id) : payment;

  return NextResponse.json({
    orderStatus: freshOrder?.status ?? order.status,
    paymentStatus: freshOrder?.payment_status ?? order.payment_status,
    payment: freshPayment
      ? {
          status: freshPayment.status,
          vaNumber: freshPayment.va_number,
          paymentCode: freshPayment.payment_code,
          billKey: freshPayment.bill_key,
          expiryTime: freshPayment.expiry_time,
        }
      : null,
  });
}
