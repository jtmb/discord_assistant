"use client";

import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { MobileNav } from "@/components/layout/MobileNav";
import { SyncBanner } from "@/components/layout/SyncBanner";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Topbar />
      <main className="pt-12 pl-[240px] transition-all duration-300">
        <div className="p-6 pb-20 md:pb-6 max-w-[1440px] mx-auto">
          <SyncBanner />
          {children}
        </div>
      </main>
      <MobileNav />
    </div>
  );
}
