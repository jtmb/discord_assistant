"use client";

import { useState, useEffect, useRef } from "react";
import { Check, ChevronDown, Server, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface Guild {
  id: string;
  name: string;
  iconUrl: string | null;
  owner: boolean;
}

export function ServerPicker() {
  const [guilds, setGuilds] = useState<Guild[]>([]);
  const [currentGuild, setCurrentGuild] = useState<Guild | null>(null);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClick);
      return () => document.removeEventListener("mousedown", handleClick);
    }
  }, [open]);

  // Fetch guilds and current guild info
  useEffect(() => {
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };

    async function load() {
      try {
        // Fetch guilds list from Discord and current settings in parallel
        const [guildsRes, settingsRes] = await Promise.all([
          fetch("/api/guilds"),
          fetch("/api/settings/guild"),
        ]);

        let guildsData: Guild[] = [];

        // Parse guilds
        if (guildsRes.ok) {
          const data = await safeJson(guildsRes);
          guildsData = data.guilds || [];
          setGuilds(guildsData);
        }

        // Parse current guild from settings
        if (settingsRes.ok) {
          const settingsData = await safeJson(settingsRes);
          const currentId = settingsData.settings?.["discord.guild_id"];
          const currentName = settingsData.settings?.["general.server_name"];

          if (currentId) {
            // Match against the guilds list to get the icon URL
            const matched = guildsData.find((g) => g.id === currentId);
            setCurrentGuild({
              id: currentId,
              name: currentName || matched?.name || "Unknown Server",
              iconUrl: matched?.iconUrl || settingsData.settings?.["discord.guild_icon"] || null,
              owner: matched?.owner || false,
            });
          }
        }
      } catch (err) {
        console.error("ServerPicker error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function selectGuild(guild: Guild) {
    setSwitching(guild.id);
    try {
      const res = await fetch("/api/guilds/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ guildId: guild.id, guildName: guild.name, guildIcon: guild.iconUrl }),
      });
      if (!res.ok) throw new Error("Failed to select guild");
      setCurrentGuild(guild);
      setOpen(false);
      // Reload to refresh all data for new guild
      window.location.reload();
    } catch (err) {
      console.error("Failed to select guild:", err);
    } finally {
      setSwitching(null);
    }
  }

  const showNoGuilds = !loading && guilds.length === 0 && !currentGuild;
  const showPicker = !loading && guilds.length > 0;
  const needsSelection = !loading && guilds.length > 0 && !currentGuild;

  return (
    <div ref={containerRef} className="relative">
      {/* Current guild button */}
      <button
        onClick={() => {
          if (guilds.length > 0) setOpen(!open);
        }}
        disabled={loading || showNoGuilds}
        className={cn(
          "flex items-center gap-2 h-8 px-2.5 rounded-md text-sm transition-colors",
          "hover:bg-surface-hover",
          open && "bg-surface-hover",
          (loading || showNoGuilds) && "cursor-default opacity-60",
          needsSelection && "bg-blurple/10 hover:bg-blurple/20 border border-blurple/30"
        )}
        title={currentGuild?.name || "Select a server"}
      >
        {loading ? (
          <>
            <RefreshCw className="w-3.5 h-3.5 animate-spin text-text-muted" />
            <span className="text-text-muted text-xs hidden sm:inline">Loading...</span>
          </>
        ) : currentGuild ? (
          <>
            {currentGuild.iconUrl ? (
              <img
                src={currentGuild.iconUrl}
                alt=""
                className="w-5 h-5 rounded-full object-cover"
              />
            ) : (
              <div className="w-5 h-5 rounded-full bg-blurple flex items-center justify-center flex-shrink-0">
                <span className="text-[10px] font-bold text-white">
                  {currentGuild.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <span className="text-text-primary font-medium text-xs max-w-[100px] truncate hidden sm:inline">
              {currentGuild.name}
            </span>
            {guilds.length > 1 && (
              <ChevronDown className={cn("w-3 h-3 text-text-muted transition-transform", open && "rotate-180")} />
            )}
          </>
        ) : needsSelection ? (
          <>
            <Server className="w-3.5 h-3.5 text-blurple" />
            <span className="text-blurple font-medium text-xs hidden sm:inline">
              Select a server
            </span>
            <ChevronDown className={cn("w-3 h-3 text-blurple transition-transform", open && "rotate-180")} />
          </>
        ) : showNoGuilds ? (
          <>
            <Server className="w-3.5 h-3.5 text-text-muted" />
            <span className="text-text-muted text-xs hidden sm:inline">No servers</span>
          </>
        ) : null}
      </button>

      {/* Dropdown */}
      {open && showPicker && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-surface-raised border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          <div className="px-3 py-2 border-b border-border-subtle">
            <p className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              Your Servers
            </p>
          </div>
          <div className="max-h-64 overflow-y-auto py-1">
            {guilds.map((guild) => {
              const isCurrent = currentGuild?.id === guild.id;
              const isBusy = switching === guild.id;
              return (
                <button
                  key={guild.id}
                  onClick={() => !isCurrent && selectGuild(guild)}
                  disabled={isCurrent || isBusy}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 text-left transition-colors",
                    isCurrent
                      ? "bg-blurple/10 cursor-default"
                      : "hover:bg-surface-hover",
                    isBusy && "opacity-50"
                  )}
                >
                  {guild.iconUrl ? (
                    <img
                      src={guild.iconUrl}
                      alt=""
                      className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-blurple flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-white">
                        {guild.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">
                      {guild.name}
                      {guild.owner && (
                        <span className="ml-1.5 text-[10px] text-yellow font-semibold uppercase tracking-wider">
                          Owner
                        </span>
                      )}
                    </p>
                  </div>
                  {isCurrent && (
                    <Check className="w-4 h-4 text-blurple flex-shrink-0" />
                  )}
                  {isBusy && (
                    <RefreshCw className="w-4 h-4 animate-spin text-text-muted flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
