"use client";

import { cn } from "@/lib/utils";
import { Moon, Sun, Bell, LogOut, Search } from "lucide-react";
import { useTheme } from "next-themes";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { ServerPicker } from "@/components/layout/ServerPicker";

export function Topbar() {
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const [mounted, setMounted] = useState(false);
  const [sseConnected, setSseConnected] = useState(true);

  useEffect(() => setMounted(true), []);

  return (
    <header className="fixed top-0 right-0 left-[240px] h-12 bg-surface border-b border-border z-20 flex items-center justify-between px-4 gap-4">
      {/* Left: server picker + status */}
      <div className="flex items-center gap-3 min-w-0">
        <ServerPicker />
        <div className="w-px h-5 bg-border-subtle flex-shrink-0" />
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <span
            className={cn(
              "w-2 h-2 rounded-full ring-2",
              sseConnected
                ? "bg-green ring-green/20"
                : "bg-red ring-red/20"
            )}
          />
          <span className="text-xs text-text-muted hidden sm:inline">
            {sseConnected ? "Live" : "Disconnected"}
          </span>
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-1">
        {/* Theme toggle */}
        {mounted && (
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="p-2 rounded-md text-text-muted hover:bg-surface-hover hover:text-text-secondary transition-colors"
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        )}

        {/* Notification bell */}
        <button className="p-2 rounded-md text-text-muted hover:bg-surface-hover hover:text-text-secondary transition-colors relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red ring-2 ring-surface" />
        </button>

        {/* User pill */}
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="flex items-center gap-2 ml-1 pl-2 pr-1.5 py-1 rounded-md hover:bg-surface-hover transition-colors group"
          title="Sign out"
        >
          <Avatar
            src={session?.user?.image}
            alt={session?.user?.name || "U"}
            size="sm"
          />
          <span className="text-sm font-medium text-text-primary hidden md:block max-w-[100px] truncate group-hover:text-text-secondary transition-colors">
            {session?.user?.name || "User"}
          </span>
          <LogOut className="w-3.5 h-3.5 text-text-muted hidden md:block group-hover:text-red transition-colors" />
        </button>
      </div>
    </header>
  );
}
