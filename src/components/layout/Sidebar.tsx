"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Shield,
  MessageSquare,
  Settings,
  Bot,
  Gamepad2,
  Bell,
  Sparkles,
  Heart,
  ChevronLeft,
  ChevronRight,
  Zap,
  BookOpen,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/members", label: "Members", icon: Users },
  { href: "/moderation", label: "Moderation", icon: Shield },
  { href: "/messages", label: "Messages", icon: MessageSquare },
  { href: "/automation", label: "Automation", icon: Zap },
  { href: "/engagement", label: "Engagement", icon: Heart },
  { href: "/games", label: "Games", icon: Gamepad2 },
  { href: "/ai", label: "AI Features", icon: Sparkles },
  { href: "/logging", label: "Logging", icon: Bell },
  { href: "/personalization", label: "Personalize", icon: Bot },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/docs", label: "Documentation", icon: BookOpen },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-full bg-surface border-r border-border z-30 transition-all duration-300 flex flex-col",
        collapsed ? "w-[60px]" : "w-[240px]"
      )}
    >
      {/* Server header */}
      <div
        className={cn(
          "h-12 flex items-center border-b border-border flex-shrink-0",
          collapsed ? "justify-center px-0" : "gap-3 px-4"
        )}
      >
        <div className="w-8 h-8 rounded-full bg-blurple flex items-center justify-center flex-shrink-0 shadow-[0_0_8px_rgba(88,101,242,0.3)]">
          <Zap className="w-4 h-4 text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-text-primary text-sm truncate">Discord Asst</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-1.5 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md text-sm font-medium transition-all duration-150 group relative",
                collapsed ? "justify-center px-0 py-2.5" : "px-2.5 py-2",
                isActive
                  ? "bg-blurple/15 text-text-primary"
                  : "text-text-secondary hover:bg-surface-hover hover:text-text-primary"
              )}
              title={collapsed ? item.label : undefined}
            >
              {/* Active pill indicator */}
              {isActive && !collapsed && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 rounded-r-full bg-blurple" />
              )}
              {isActive && collapsed && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-r-full bg-blurple" />
              )}
              <item.icon
                className={cn(
                  "w-5 h-5 flex-shrink-0 transition-colors",
                  isActive ? "text-blurple" : "text-text-muted group-hover:text-text-secondary"
                )}
              />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-border p-2 flex-shrink-0">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-md text-text-muted hover:bg-surface-hover hover:text-text-secondary transition-colors"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4 mr-2" />
              <span className="text-xs">Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
