import { NextRequest, NextResponse } from "next/server";
import { searchDestinations } from "@/lib/rajaongkir";
import { checkRateLimit } from "@/lib/rate-limit";

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const limit = checkRateLimit(`destination:${ip}`, 40, 60_000);
  if (!limit.allowed) return NextResponse.json({ error: "Terlalu banyak permintaan." }, { status: 429 });

  const query = request.nextUrl.searchParams.get("q") ?? "";
  if (query.trim().length < 3) return NextResponse.json({ data: [] });

  try {
    const data = await searchDestinations(query, 8);
    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Gagal mencari kecamatan." },
      { status: 503 },
    );
  }
}
