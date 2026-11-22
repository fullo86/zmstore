import { NextRequest, NextResponse } from "next/server";
import { env } from "@/lib/env";
import { expireStalePayments, sendPaymentReminders } from "@/services/payment.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function unauthorized(message: string, status = 401) {
  return NextResponse.json({ ok: false, message }, { status });
}

async function handle(request: NextRequest) {
  const secret = env.CRON_SECRET;
  if (!secret) {
    return unauthorized("CRON_SECRET belum dikonfigurasi.");
  }

  const authorization = request.headers.get("authorization") ?? "";
  if (authorization !== `Bearer ${secret}`) {
    return unauthorized("Unauthorized.");
  }

  try {
    const expiry = await expireStalePayments();
    const reminders = await sendPaymentReminders(3);

    return NextResponse.json({
      ok: true,
      ranAt: new Date().toISOString(),
      expiry,
      reminders,
    });
  } catch (error) {
    console.error("[cron/payments]", error);
    return NextResponse.json(
      { ok: false, message: "Gagal menjalankan cron pembayaran." },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  return handle(request);
}

export async function POST(request: NextRequest) {
  return handle(request);
}
