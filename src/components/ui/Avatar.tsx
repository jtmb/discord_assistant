import { cn, getAvatarUrl } from "@/lib/utils";
import * as React from "react";

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string | null;
  userId?: string;
  alt?: string;
  size?: "sm" | "md" | "lg" | "xl";
  fallback?: string;
  status?: "online" | "idle" | "dnd" | "offline";
  showStatus?: boolean;
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(
  ({ className, src, userId, alt = "", size = "md", fallback, status, showStatus, ...props }, ref) => {
    const sizes = {
      sm: "w-8 h-8",
      md: "w-10 h-10",
      lg: "w-12 h-12",
      xl: "w-20 h-20",
    };

    const statusSizes = {
      sm: "w-2.5 h-2.5 right-0 bottom-0",
      md: "w-3 h-3 right-0 bottom-0",
      lg: "w-3.5 h-3.5 right-0 bottom-0",
      xl: "w-4 h-4 right-0.5 bottom-0.5",
    };

    const statusColors = {
      online: "bg-green",
      idle: "bg-yellow",
      dnd: "bg-red",
      offline: "bg-text-muted",
    };

    const initials = fallback
      ? fallback.slice(0, 2).toUpperCase()
      : alt.slice(0, 2).toUpperCase();

    const imgSrc = userId && src ? getAvatarUrl(userId, src) : src;

    return (
      <div ref={ref} className={cn("relative inline-flex", className)} {...props}>
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={alt}
            className={cn("rounded-full object-cover ring-2 ring-surface", sizes[size])}
          />
        ) : (
          <div
            className={cn(
              "rounded-full bg-blurple flex items-center justify-center text-white font-semibold",
              sizes[size],
              size === "sm" && "text-xs",
              size === "md" && "text-sm",
              size === "lg" && "text-base",
              size === "xl" && "text-2xl"
            )}
          >
            {initials}
          </div>
        )}
        {showStatus && status && (
          <span
            className={cn(
              "absolute rounded-full border-[3px] border-surface",
              statusSizes[size],
              statusColors[status]
            )}
          />
        )}
      </div>
    );
  }
);

Avatar.displayName = "Avatar";
export { Avatar };
