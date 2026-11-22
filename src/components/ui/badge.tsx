import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 border px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.14em]",
  {
    variants: {
      variant: {
        default: "border-ink/15 bg-sand text-ink",
        gold: "border-gold/30 bg-gold/10 text-gold-dark",
        success: "border-success/25 bg-success/10 text-success",
        danger: "border-danger/25 bg-danger/10 text-danger",
        warning: "border-amber-600/25 bg-amber-50 text-amber-700",
        info: "border-blue-600/20 bg-blue-50 text-blue-700",
        outline: "border-ink/20 bg-transparent text-ink",
        dark: "border-ink bg-ink text-cream",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
