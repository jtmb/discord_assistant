"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Shield,
  MessageSquare,
  Zap,
  Heart,
  Gamepad2,
  Sparkles,
  Bell,
  Bot,
  Settings,
} from "lucide-react";

const mobileNavItems = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/members", label: "Members", icon: Users },
  { href: "/moderation", label: "Mod", icon: Shield },
  { href: "/messages", label: "Msgs", icon: MessageSquare },
  { href: "/automation", label: "Auto", icon: Zap },
  { href: "/ai", label: "AI", icon: Sparkles },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-14 bg-surface border-t border-border z-30 md:hidden flex items-center justify-around px-1 pb-safe">
      {mobileNavItems.map((item) => {
        const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-md min-w-[48px] transition-colors relative",
              isActive
                ? "text-blurple"
                : "text-text-muted hover:text-text-secondary"
            )}
          >
            {isActive && (
              <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-blurple" />
            )}
            <item.icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
