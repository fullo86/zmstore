import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none text-[0.78rem] font-semibold uppercase tracking-[0.14em] transition-all disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-cream [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-ink text-cream hover:bg-ink-soft",
        gold: "bg-gold text-white hover:bg-gold-dark",
        outline: "border border-ink/25 bg-transparent text-ink hover:border-ink hover:bg-ink hover:text-cream",
        soft: "bg-sand text-ink hover:bg-sand-dark",
        ghost: "text-ink hover:bg-sand",
        link: "normal-case tracking-normal text-ink underline-offset-4 hover:underline p-0 h-auto",
        danger: "bg-danger text-white hover:bg-danger/85",
        success: "bg-success text-white hover:bg-success/85",
      },
      size: {
        default: "h-11 px-6",
        sm: "h-9 px-4 text-[0.7rem]",
        lg: "h-13 px-8",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

export { buttonVariants };
