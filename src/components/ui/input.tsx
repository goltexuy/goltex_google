import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, error, id, ...props }, ref) => {
    const errorId = id ? `${id}-error` : undefined;
    return (
      <div className="w-full">
        <input
          id={id}
          type={type}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error && errorId ? errorId : undefined}
          className={cn(
            "flex h-10 w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-[#0B0D11] transition placeholder:text-neutral-400 focus-visible:border-[#0077C2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#24B3F0]/30 disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-red-500 focus-visible:ring-red-500/30",
            className
          )}
          {...props}
        />
        {error && (
          <p id={errorId} className="mt-1 text-xs font-medium text-red-600" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("block text-xs font-semibold text-neutral-600", className)}
    {...props}
  />
));
Label.displayName = "Label";
