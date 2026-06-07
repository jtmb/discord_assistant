import { cn } from "@/lib/utils";
import * as React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger" | "outline" | "link";
  size?: "sm" | "md" | "lg" | "icon";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    const variants = {
      primary:
        "bg-blurple text-white hover:bg-blurple-hover shadow-sm hover:shadow-md hover:shadow-blurple/20 active:bg-blurple-hover",
      secondary:
        "bg-surface-active text-text-primary hover:bg-border-strong active:bg-border",
      ghost:
        "bg-transparent text-text-secondary hover:bg-surface-hover hover:text-text-primary",
      danger:
        "bg-red text-white hover:bg-red/90 shadow-sm hover:shadow-md hover:shadow-red/20",
      outline:
        "bg-transparent border border-border text-text-primary hover:bg-surface-hover hover:border-border-strong",
      link:
        "bg-transparent text-text-link hover:underline underline-offset-2",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-xs rounded-md gap-1.5",
      md: "px-4 py-2 text-sm rounded-md gap-2",
      lg: "px-6 py-3 text-base rounded-lg gap-2.5",
      icon: "p-2 rounded-md",
    };

    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-semibold transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blurple/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]",
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export { Button };
