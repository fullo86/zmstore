import { cn } from "@/lib/utils";

export function RatingStars({ rating, count, size = "sm", className }: { rating: number | string; count?: number; size?: "sm" | "md"; className?: string }) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} aria-label={`Rating ${value.toFixed(1)} dari 5`}>
      <span className={cn("tracking-[0.12em] text-gold", size === "md" ? "text-base" : "text-xs")}>
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} aria-hidden>{value >= star - 0.35 ? "★" : "☆"}</span>
        ))}
      </span>
      {count != null && <span className="text-[0.7rem] text-muted">({count})</span>}
    </span>
  );
}
