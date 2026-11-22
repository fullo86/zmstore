"use client";

import { useActionState, useState } from "react";
import { submitReviewAction } from "@/actions/review";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function ReviewForm({ productId, orderItemId }: { productId: number; orderItemId: number }) {
  const [state, action] = useActionState(submitReviewAction, initialActionState);
  const [rating, setRating] = useState(5);

  if (state?.ok) return <FormAlert variant="success" message={state.message} />;

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="product_id" value={productId} />
      <input type="hidden" name="order_item_id" value={orderItemId} />
      <input type="hidden" name="rating" value={rating} />
      <FormAlert message={state?.message} />
      <div>
        <Label>Rating</Label>
        <div className="mt-2 flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} type="button" onClick={() => setRating(value)} className={cn("text-2xl transition-colors", value <= rating ? "text-gold" : "text-ink/20")} aria-label={`${value} bintang`}>★</button>
          ))}
        </div>
      </div>
      <div>
        <Label htmlFor="review-title">Judul (opsional)</Label>
        <Input id="review-title" name="title" maxLength={150} className="mt-2" placeholder="Ringkas pengalamanmu" />
      </div>
      <div>
        <Label htmlFor="review-comment">Ulasan</Label>
        <Textarea id="review-comment" name="comment" required minLength={5} maxLength={2000} className="mt-2" placeholder="Ceritakan kualitas, ukuran, dan kenyamanan produk…" />
        <FieldError message={state?.errors?.comment} />
      </div>
      <SubmitButton size="sm">Kirim Ulasan</SubmitButton>
    </form>
  );
}
