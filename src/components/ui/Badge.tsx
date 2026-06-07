import { cn } from "@/lib/utils";
import * as React from "react";

const Badge = React.forwardRef<
  HTMLSpanElement,
  React.HTMLAttributes<HTMLSpanElement> & {
    variant?: "default" | "success" | "warning" | "danger" | "blurple" | "fuchsia" | "link";
  }
>(({ className, variant = "default", ...props }, ref) => {
  const variants = {
    default: "bg-surface-active text-text-secondary",
    success: "bg-green-bg text-green",
    warning: "bg-yellow-bg text-yellow",
    danger: "bg-red-bg text-red",
    blurple: "bg-blurple-bg text-blurple",
    fuchsia: "bg-fuchsia-bg text-fuchsia",
    link: "bg-transparent text-text-link",
  };

  return (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        variants[variant],
        className
      )}
      {...props}
    />
  );
});

Badge.displayName = "Badge";
export { Badge };
