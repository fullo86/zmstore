"use server";

import { revalidatePath } from "next/cache";
import { Op } from "sequelize";
import { Order, OrderItem, Product, Review } from "@/models";
import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import { tooManyRequestsMessage } from "@/lib/request-context";
import { reviewSchema, formatZodError, formDataToObject } from "@/lib/validations";
import type { ActionState } from "@/actions/types";

export async function submitReviewAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu." };

  const parsed = reviewSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  const userLimit = checkRateLimit(`review:user:${user.id}`, 10, 60 * 60_000);
  const productLimit = checkRateLimit(`review:product:${user.id}:${parsed.data.product_id}`, 3, 60 * 60_000);
  if (!userLimit.allowed || !productLimit.allowed) {
    const retryAfter = Math.max(userLimit.retryAfterSeconds, productLimit.retryAfterSeconds);
    return { ok: false, message: tooManyRequestsMessage(retryAfter, "minutes") };
  }

  const item = await OrderItem.findOne({
    where: { id: parsed.data.order_item_id, product_id: parsed.data.product_id },
    include: [{
      model: Order,
      as: "order",
      where: {
        user_id: user.id,
        status: { [Op.in]: ["DELIVERED", "COMPLETED"] },
      },
    }],
  });
  if (!item) return { ok: false, message: "Kamu hanya dapat mengulas produk yang sudah diterima." };

  const existing = await Review.findOne({ where: { user_id: user.id, order_item_id: item.id } });
  if (existing) return { ok: false, message: "Kamu sudah mengulas produk ini." };

  await Review.create({
    product_id: parsed.data.product_id,
    user_id: user.id,
    order_item_id: item.id,
    rating: parsed.data.rating,
    title: parsed.data.title || null,
    comment: parsed.data.comment,
    status: "pending",
  });

  revalidatePath(`/product/${item.product_id}`);
  revalidatePath("/account/reviews");
  return { ok: true, message: "Terima kasih! Ulasanmu menunggu moderasi." };
}

export async function refreshProductRating(productId: number) {
  const approved = await Review.findAll({
    where: { product_id: productId, status: "approved" },
    attributes: ["rating"],
  });
  const count = approved.length;
  const avg = count ? approved.reduce((sum, r) => sum + Number(r.rating), 0) / count : 0;
  await Product.update(
    { rating_avg: Math.round(avg * 100) / 100, review_count: count },
    { where: { id: productId } },
  );
}
