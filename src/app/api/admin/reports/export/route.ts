import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, can } from "@/lib/auth";
import { getSalesReport, toCsv, type DateRangeKey } from "@/services/report.service";
import { formatDateTime } from "@/lib/utils";

export const dynamic = "force-dynamic";

const RANGES: DateRangeKey[] = ["today", "yesterday", "7d", "30d", "month", "year", "all", "custom"];

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user || !can(user, "reports.view")) {
    return NextResponse.json({ error: "Tidak memiliki akses." }, { status: 403 });
  }

  const rangeRaw = request.nextUrl.searchParams.get("range") ?? "30d";
  const range = (RANGES.includes(rangeRaw as DateRangeKey) ? rangeRaw : "30d") as DateRangeKey;
  const from = request.nextUrl.searchParams.get("from") ?? undefined;
  const to = request.nextUrl.searchParams.get("to") ?? undefined;
  const type = request.nextUrl.searchParams.get("type") ?? "sales";

  const report = await getSalesReport(range, from, to);
  const stamp = new Date().toISOString().slice(0, 10);
  let csv: string;
  let filename: string;

  if (type === "products") {
    csv = toCsv(
      ["Produk", "SKU", "Terjual", "Pendapatan"],
      report.productStats.map((row) => [row.product_name, row.sku, row.qty, row.revenue]),
    );
    filename = `zmstore-produk-${stamp}.csv`;
  } else {
    csv = toCsv(
      ["Nomor Pesanan", "Tanggal", "Pelanggan", "Email", "Status", "Pembayaran", "Subtotal", "Diskon", "Ongkir", "Pajak", "Total"],
      report.orders.map((order) => [
        order.order_number,
        formatDateTime(order.created_at),
        order.customer_name,
        order.customer_email,
        order.status,
        order.payment_status,
        Number(order.subtotal),
        Number(order.discount),
        Number(order.shipping_cost),
        Number(order.tax),
        Number(order.grand_total),
      ]),
    );
    filename = `zmstore-penjualan-${stamp}.csv`;
  }

  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
