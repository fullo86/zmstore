import type { Metadata } from "next";
import Link from "next/link";
import { Truck, PackageCheck, Clock3, TriangleAlert } from "lucide-react";
import { Shipment, Order } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { PageHeader, AdminEmpty, StatCard } from "@/components/admin/admin-ui";
import { ShipmentForm } from "@/components/admin/order-forms";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatDateTime, formatNumber, courierName, SHIPMENT_STATUS_LABELS } from "@/lib/utils";

export const metadata: Metadata = { title: "Pengiriman" };
export const dynamic = "force-dynamic";

export default async function AdminShippingPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin("shipping.manage");
  const { status } = await searchParams;

  const where = status && ["PENDING", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"].includes(status) ? { status } : undefined;

  const shipments = await Shipment.findAll({
    where,
    include: [{ model: Order, as: "order", attributes: ["id", "order_number", "customer_name", "status", "shipping_method"] }],
    order: [["created_at", "DESC"]],
    limit: 100,
  });

  const counts = await Shipment.findAll({
    attributes: ["status", [Shipment.sequelize!.fn("COUNT", Shipment.sequelize!.col("id")), "count"]],
    group: ["status"],
    raw: true,
  });
  const countMap = new Map(counts.map((row) => [row.status, Number((row as unknown as { count: number }).count ?? 0)]));

  return (
    <div>
      <PageHeader title="Pengiriman" description="Kelola resi, kurir, dan status pengiriman pesanan." />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Menunggu Pickup" value={formatNumber(countMap.get("PENDING") ?? 0)} icon={Clock3} tone="warning" />
        <StatCard label="Dalam Perjalanan" value={formatNumber(countMap.get("IN_TRANSIT") ?? 0)} icon={Truck} />
        <StatCard label="Terkirim" value={formatNumber(countMap.get("DELIVERED") ?? 0)} icon={PackageCheck} tone="success" />
        <StatCard label="Gagal Kirim" value={formatNumber(countMap.get("FAILED") ?? 0)} icon={TriangleAlert} tone="danger" />
      </div>

      <div className="my-4 flex flex-wrap gap-1.5">
        <Link href="/admin/shipping" className={cn("border px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.1em]", !status ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink")}>Semua</Link>
        {Object.entries(SHIPMENT_STATUS_LABELS).map(([value, label]) => (
          <Link key={value} href={`/admin/shipping?status=${value}`} className={cn("border px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.1em]", status === value ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink")}>{label}</Link>
        ))}
      </div>

      {shipments.length ? (
        <div className="space-y-3">
          {shipments.map((shipment) => (
            <details key={shipment.id} className="border border-ink/10 bg-white">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge variant={shipment.status === "DELIVERED" ? "success" : shipment.status === "FAILED" ? "danger" : shipment.status === "IN_TRANSIT" ? "info" : "warning"}>
                    {SHIPMENT_STATUS_LABELS[shipment.status] ?? shipment.status}
                  </Badge>
                  <div>
                    <p className="font-mono text-xs font-medium">{shipment.order?.order_number ?? `#${shipment.order_id}`}</p>
                    <p className="text-[0.62rem] text-muted">{shipment.order?.customer_name ?? "-"} · {courierName(shipment.courier)} {shipment.service ?? ""}</p>
                  </div>
                  <span className="font-mono text-[0.65rem] text-muted">{shipment.tracking_number ?? "Belum ada resi"}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden text-[0.6rem] text-muted sm:inline">{formatDateTime(shipment.created_at)}</span>
                  {shipment.order && <Link href={`/admin/orders/${shipment.order.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-7 px-2 text-[0.58rem]")}>Pesanan</Link>}
                </div>
              </summary>
              <div className="border-t border-ink/10 p-4">
                <ShipmentForm shipment={{ id: shipment.id, courier: shipment.courier, service: shipment.service, tracking_number: shipment.tracking_number, status: shipment.status }} />
              </div>
            </details>
          ))}
        </div>
      ) : (
        <AdminEmpty title="Belum ada pengiriman" description="Data pengiriman dibuat otomatis saat pelanggan melakukan checkout." />
      )}
    </div>
  );
}
