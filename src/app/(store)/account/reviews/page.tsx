import type { Metadata } from "next";
import Link from "next/link";
import { requireCustomer } from "@/lib/auth";
import { getReviewableItems } from "@/actions/account";
import { Review } from "@/models";
import { RatingStars } from "@/components/store/rating-stars";
import { ReviewForm } from "@/components/store/review-form";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Ulasan Saya" };

export default async function AccountReviewsPage() {
  const user = await requireCustomer();
  const [items, reviews] = await Promise.all([
    getReviewableItems(user.id),
    Review.findAll({ where: { user_id: user.id }, include: [{ model: (await import("@/models")).Product, as: "product", attributes: ["id", "name", "slug"] }], order: [["created_at", "DESC"]] }),
  ]);

  const reviewed = new Set(reviews.map((review) => review.order_item_id));
  const pendingReview = items.filter((item) => !reviewed.has(item.id));

  return (
    <div>
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Umpan Balik</p>
        <h1 className="mt-2 font-display text-4xl">Ulasan Saya</h1>
      </div>

      <section className="mt-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Menunggu Diulas</h2>
        <div className="mt-3 space-y-4">
          {pendingReview.map((item) => (
            <div key={item.id} className="border border-ink/10 bg-white p-5">
              <p className="text-sm font-semibold">{item.product_name}</p>
              <p className="mt-1 text-xs text-muted">Pesanan {item.order?.order_number}</p>
              <div className="mt-4"><ReviewForm productId={item.product_id ?? 0} orderItemId={item.id} /></div>
            </div>
          ))}
          {!pendingReview.length && <p className="text-sm text-muted">Tidak ada produk yang menunggu ulasan.</p>}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Ulasan Terkirim</h2>
        <div className="mt-3 space-y-3">
          {reviews.map((review) => (
            <div key={review.id} className="border border-ink/10 bg-white p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/product/${review.product?.slug ?? ""}`} className="text-sm font-semibold hover:underline">{review.product?.name ?? "Produk"}</Link>
                <Badge variant={review.status === "approved" ? "success" : review.status === "rejected" ? "danger" : "warning"}>{review.status === "approved" ? "Disetujui" : review.status === "rejected" ? "Ditolak" : "Menunggu Moderasi"}</Badge>
              </div>
              <div className="mt-2 flex items-center gap-3"><RatingStars rating={review.rating} /><span className="text-[0.65rem] text-muted">{formatDate(review.created_at)}</span></div>
              {review.title && <p className="mt-2 text-sm font-medium">{review.title}</p>}
              {review.comment && <p className="mt-1 text-sm text-muted">{review.comment}</p>}
            </div>
          ))}
          {!reviews.length && <p className="text-sm text-muted">Belum ada ulasan.</p>}
        </div>
      </section>
    </div>
  );
}
