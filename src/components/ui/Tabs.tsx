"use client";

import { cn } from "@/lib/utils";
import * as React from "react";

interface TabsProps {
  tabs: { id: string; label: string; icon?: React.ReactNode }[];
  activeTab: string;
  onTabChange: (id: string) => void;
  className?: string;
}

function Tabs({ tabs, activeTab, onTabChange, className }: TabsProps) {
  return (
    <div className={cn("flex border-b border-border overflow-x-auto", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={cn(
            "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-150 border-b-[3px] -mb-[1px] whitespace-nowrap",
            activeTab === tab.id
              ? "text-text-primary border-blurple"
              : "text-text-muted border-transparent hover:text-text-secondary hover:border-border-strong"
          )}
        >
          {tab.icon && (
            <span className={cn(
              activeTab === tab.id ? "text-blurple" : "text-text-muted"
            )}>
              {tab.icon}
            </span>
          )}
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export { Tabs };
