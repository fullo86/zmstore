import type { Metadata } from "next";
import Link from "next/link";
import { Star, MessageSquareText } from "lucide-react";
import { Review, User, Product } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { moderateReviewAction, deleteReviewAction } from "@/actions/admin/marketing";
import { PageHeader, AdminEmpty, TableShell, StatCard } from "@/components/admin/admin-ui";
import { AdminActionButton } from "@/components/admin/action-button";
import { RatingStars } from "@/components/store/rating-stars";
import { Badge } from "@/components/ui/badge";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Ulasan" };
export const dynamic = "force-dynamic";

export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin("reviews.manage");
  const { status } = await searchParams;
  const where = status && ["pending", "approved", "rejected"].includes(status) ? { status } : undefined;

  const [reviews, counts] = await Promise.all([
    Review.findAll({
      where,
      include: [
        { model: User, as: "user", attributes: ["id", "name", "email"] },
        { model: Product, as: "product", attributes: ["id", "name", "slug"] },
      ],
      order: [["created_at", "DESC"]],
      limit: 100,
    }),
    Review.findAll({
      attributes: ["status", [Review.sequelize!.fn("COUNT", Review.sequelize!.col("id")), "count"]],
      group: ["status"],
      raw: true,
    }),
  ]);

  const countMap = new Map(counts.map((row) => [row.status, Number((row as unknown as { count: number }).count ?? 0)]));
  const tabs = [
    { key: undefined, label: "Semua" },
    { key: "pending", label: "Menunggu" },
    { key: "approved", label: "Disetujui" },
    { key: "rejected", label: "Ditolak" },
  ];

  return (
    <div>
      <PageHeader title="Ulasan" description="Moderasi ulasan pelanggan. Rating produk dihitung ulang otomatis dari ulasan yang disetujui." />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Menunggu" value={String(countMap.get("pending") ?? 0)} icon={MessageSquareText} tone="warning" />
        <StatCard label="Disetujui" value={String(countMap.get("approved") ?? 0)} icon={Star} tone="success" />
        <StatCard label="Ditolak" value={String(countMap.get("rejected") ?? 0)} icon={MessageSquareText} tone="danger" />
        <StatCard label="Total Ulasan" value={String((countMap.get("pending") ?? 0) + (countMap.get("approved") ?? 0) + (countMap.get("rejected") ?? 0))} icon={Star} />
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.key ? `/admin/reviews?status=${tab.key}` : "/admin/reviews"}
            className={cn("border px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.1em]", status === tab.key ? "border-ink bg-ink text-cream" : "border-ink/15 bg-white hover:border-ink")}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {reviews.length ? (
        <TableShell>
          <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
            <tr>
              <th className="px-4 py-3 font-semibold">Produk</th>
              <th className="px-4 py-3 font-semibold">Pelanggan</th>
              <th className="px-4 py-3 font-semibold">Rating</th>
              <th className="px-4 py-3 font-semibold">Ulasan</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5">
            {reviews.map((review) => (
              <tr key={review.id} className="align-top hover:bg-sand/20">
                <td className="px-4 py-3">
                  <Link href={`/product/${review.product?.slug ?? ""}`} className="text-xs font-medium hover:text-gold-dark">{review.product?.name ?? "-"}</Link>
                </td>
                <td className="px-4 py-3">
                  <p className="text-xs">{review.user?.name ?? "-"}</p>
                  <p className="text-[0.6rem] text-muted">{review.user?.email}</p>
                  <p className="text-[0.58rem] text-muted">{formatDateTime(review.created_at)}</p>
                </td>
                <td className="px-4 py-3"><RatingStars rating={review.rating} /></td>
                <td className="max-w-sm px-4 py-3">
                  {review.title && <p className="text-xs font-semibold">{review.title}</p>}
                  <p className="text-[0.68rem] leading-relaxed text-muted">{review.comment}</p>
                  {review.admin_note && <p className="mt-1 text-[0.58rem] italic text-muted">Catatan admin: {review.admin_note}</p>}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={review.status === "approved" ? "success" : review.status === "rejected" ? "danger" : "warning"}>
                    {review.status === "approved" ? "Disetujui" : review.status === "rejected" ? "Ditolak" : "Menunggu"}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {review.status !== "approved" && (
                      <AdminActionButton action={moderateReviewAction.bind(null, review.id, "approved")} label="Setujui" variant="success" size="sm" className="h-8 px-2.5 text-[0.6rem]" />
                    )}
                    {review.status !== "rejected" && (
                      <AdminActionButton action={moderateReviewAction.bind(null, review.id, "rejected")} label="Tolak" variant="soft" size="sm" className="h-8 px-2.5 text-[0.6rem]" />
                    )}
                    <AdminActionButton
                      action={deleteReviewAction.bind(null, review.id)}
                      label="Hapus"
                      variant="danger"
                      size="sm"
                      className="h-8 px-2.5 text-[0.6rem]"
                      confirmMessage="Hapus ulasan ini secara permanen?"
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      ) : (
        <AdminEmpty title="Tidak ada ulasan" description="Ulasan pelanggan akan muncul di sini untuk dimoderasi." />
      )}
    </div>
  );
}
