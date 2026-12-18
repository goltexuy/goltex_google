import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-bold transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#E0F4FD] text-[#0077C2]",
        celeste: "border-transparent bg-[#24B3F0] text-[#0B0D11]",
        success: "border-emerald-200 bg-emerald-50 text-[#0E9F6E]",
        warning: "border-amber-200 bg-amber-50 text-amber-800",
        danger: "border-red-200 bg-red-50 text-red-700",
        dark: "border-transparent bg-[#0B0D11] text-white",
        outline: "border-neutral-200 bg-white text-neutral-600",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}
