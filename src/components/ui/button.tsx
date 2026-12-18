"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*="size-"])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-[#24B3F0] focus-visible:ring-offset-1',
  {
    variants: {
      variant: {
        default: "bg-[#0077C2] text-white shadow-card-subtle hover:bg-[#0064A6]",
        celeste: "bg-[#24B3F0] text-[#0B0D11] font-bold shadow-card-subtle hover:bg-[#49C2F4]",
        ink: "bg-[#0B0D11] text-white shadow-card-subtle hover:bg-neutral-800",
        destructive: "bg-red-600 text-white shadow-card-subtle hover:bg-red-700",
        outline:
          "border border-neutral-200 bg-white text-[#0B0D11] shadow-card-subtle hover:bg-[#F3F5F8] hover:border-neutral-300",
        secondary: "bg-[#F3F5F8] text-[#0B0D11] hover:bg-neutral-200/75",
        ghost: "text-neutral-600 hover:bg-[#F3F5F8] hover:text-[#0B0D11]",
        link: "text-[#0077C2] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-lg px-3 text-xs",
        lg: "h-11 rounded-xl px-6 text-sm",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        data-slot="button"
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
