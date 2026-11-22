import { cn, formatRupiah } from "@/lib/utils";

export function Price({
  price,
  compareAt,
  className,
  size = "md",
}: {
  price: number | string;
  compareAt?: number | string | null;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const current = Number(price);
  const compare = compareAt != null ? Number(compareAt) : null;
  return (
    <span className={cn("inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5", className)}>
      <span
        className={cn(
          "font-semibold text-ink",
          size === "lg" ? "text-2xl" : size === "sm" ? "text-sm" : "text-base",
        )}
      >
        {formatRupiah(current)}
      </span>
      {compare != null && compare > current && (
        <span className={cn("text-muted line-through", size === "lg" ? "text-base" : "text-xs")}>
          {formatRupiah(compare)}
        </span>
      )}
    </span>
  );
}
