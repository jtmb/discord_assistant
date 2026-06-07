import { cn } from "@/lib/utils";
import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, type, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wide mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none">
              {icon}
            </div>
          )}
          <input
            ref={ref}
            type={type}
            className={cn(
              "w-full rounded-lg bg-background border border-border px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-all duration-150",
              "focus:outline-none focus:ring-2 focus:ring-blurple/30 focus:border-blurple",
              "hover:border-border-strong",
              "disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-border",
              icon && "pl-10",
              error && "border-red focus:ring-red/30 focus:border-red",
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="mt-1.5 text-xs text-red flex items-center gap-1">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export { Input };
