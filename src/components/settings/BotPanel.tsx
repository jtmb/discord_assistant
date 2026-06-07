"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/utils";
import { Play, Square, RefreshCw, Terminal, Circle } from "lucide-react";

interface BotStatus {
  running: boolean;
  pid: number | null;
  uptime: number | null;
  startedAt: string | null;
  recentLogs: string[];
}

export function BotPanel() {
  const [status, setStatus] = useState<BotStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const safeJson = async (res: Response) => {
    const text = await res.text();
    if (!text) return null;
    try { return JSON.parse(text); } catch { return null; }
  };

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/bot/status");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await safeJson(res);
      if (data) {
        setStatus(data);
        setError(null);
      }
    } catch (err: any) {
      if (err?.name !== "AbortError") {
        setError("Failed to fetch bot status");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  const startBot = async () => {
    setActionLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/bot/start", { method: "POST" });
      const data = await safeJson(res);
      if (res.ok) {
        await fetchStatus();
      } else {
        setError(data?.error || "Failed to start bot");
      }
    } catch {
      setError("Failed to start bot");
    } finally {
      setActionLoading(false);
    }
  };

  const stopBot = async () => {
    setActionLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/bot/stop", { method: "POST" });
      const data = await safeJson(res);
      if (res.ok) {
        await fetchStatus();
      } else {
        setError(data?.error || "Failed to stop bot");
      }
    } catch {
      setError("Failed to stop bot");
    } finally {
      setActionLoading(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}h ${m}m ${s}s`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8 text-center">
          <RefreshCw className="w-6 h-6 animate-spin text-text-muted mx-auto mb-3" />
          <p className="text-sm text-text-muted">Checking bot status...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Terminal className="w-5 h-5" />
          Bot Control Panel
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Status Row */}
        <div className="flex items-center justify-between mb-6 p-4 rounded-lg bg-surface-hover">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Circle
                className={cn(
                  "w-4 h-4",
                  status?.running
                    ? "text-green fill-green"
                    : "text-text-muted"
                )}
              />
              {status?.running && (
                <Circle className="w-4 h-4 text-green/40 fill-green/40 absolute top-0 left-0 animate-ping" />
              )}
            </div>
            <div>
              <span className={cn(
                "text-sm font-semibold",
                status?.running ? "text-green" : "text-text-muted"
              )}>
                {status?.running ? "Running" : "Stopped"}
              </span>
              {status?.running && status.pid && (
                <span className="text-xs text-text-muted ml-2">PID: {status.pid}</span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {status?.running && status.uptime != null && (
              <Badge variant="default" className="text-xs">
                Uptime: {formatUptime(status.uptime)}
              </Badge>
            )}
            <Button
              variant={status?.running ? "danger" : "primary"}
              size="sm"
              onClick={status?.running ? stopBot : startBot}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : status?.running ? (
                <Square className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              {status?.running ? "Stop Bot" : "Start Bot"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={fetchStatus}
              disabled={actionLoading}
              title="Refresh"
            >
              <RefreshCw className={cn("w-4 h-4", actionLoading && "animate-spin")} />
            </Button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 rounded-md bg-red/10 border border-red/20 text-sm text-red">
            {error}
          </div>
        )}

        {/* Info */}
        {status?.running && status.startedAt && (
          <div className="mb-4 text-xs text-text-muted">
            Started at: {new Date(status.startedAt).toLocaleString()}
          </div>
        )}

        {/* Log Output */}
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="px-3 py-2 bg-surface-hover border-b border-border flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5 text-text-muted" />
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              Bot Logs
            </span>
          </div>
          <div className="p-3 bg-black/50 font-mono text-xs max-h-80 overflow-y-auto">
            {status?.recentLogs && status.recentLogs.length > 0 ? (
              status.recentLogs.map((line, i) => (
                <div
                  key={i}
                  className={cn(
                    "py-0.5 leading-relaxed",
                    line.includes("[ERROR]") || line.includes("Error")
                      ? "text-red"
                      : line.includes("[WARN]") || line.includes("WARN")
                      ? "text-yellow"
                      : "text-green/80"
                  )}
                >
                  {line}
                </div>
              ))
            ) : (
              <div className="text-text-muted italic py-2 text-center">
                {status?.running
                  ? "No log output yet. Logs will appear here in real time."
                  : "Bot is not running. Start it to see logs here."}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
