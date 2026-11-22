import { NextRequest, NextResponse } from "next/server";
import { getLatestPayment, getOrderForView } from "@/services/order.service";
import { syncPaymentStatus } from "@/services/payment.service";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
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
