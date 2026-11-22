import { NextRequest, NextResponse } from "next/server";
import { getShippingOptions } from "@/services/shipping.service";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`rates:${ip}`, 30, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429 });

  const destination = request.nextUrl.searchParams.get("destination") ?? "";
  const weight = Number(request.nextUrl.searchParams.get("weight") ?? 0);
  if (!destination) return NextResponse.json({ error: "Kecamatan tujuan wajib diisi." }, { status: 400 });

  try {
    const result = await getShippingOptions(destination, Math.max(1, weight || 1000));
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal menghitung ongkir." },
      { status: 502 },
    );
  }
}
