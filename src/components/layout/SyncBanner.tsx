"use client";

import { useState, useEffect, useRef } from "react";
import { Database, Loader2, CheckCircle2, XCircle } from "lucide-react";

interface SyncStatus {
  syncing: boolean;
  startedAt: string | null;
  phase: string;
  message: string;
  progress: number;
  channelsDone: number;
  channelsTotal: number;
  messagesIndexed: number;
}

export function SyncBanner() {
  const [status, setStatus] = useState<SyncStatus | null>(null);
  const [visible, setVisible] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      try {
        const res = await fetch("/api/bot/status");
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (cancelled) return;

        const sync = data.syncStatus as SyncStatus | undefined;
        if (!sync) return;

        setStatus(sync);

        if (sync.syncing) {
          setVisible(true);
          completedRef.current = false;
        } else if (sync.progress >= 100 && !completedRef.current) {
          // Show completion briefly, then hide
          setVisible(true);
          completedRef.current = true;
          setTimeout(() => {
            if (!cancelled) setVisible(false);
          }, 6000);
        }
      } catch {
        // Silently handle polling errors
      }
    }

    poll(); // immediate first poll
    const interval = setInterval(poll, 2000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  if (!visible || !status) return null;

  const isComplete = status.progress >= 100 && !status.syncing;
  const elapsed = status.startedAt
    ? Math.floor((Date.now() - new Date(status.startedAt).getTime()) / 1000)
    : 0;
  const elapsedStr =
    elapsed < 60 ? `${elapsed}s` : `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`;

  return (
    <div
      className={`
        mb-4 rounded-lg border px-4 py-3 transition-all duration-300
        ${isComplete
          ? "border-green/40 bg-green-bg"
          : "border-blurple/40 bg-blurple-bg"
        }
      `}
    >
      <div className="flex items-center gap-3">
        {/* Icon */}
        <div className="flex-shrink-0">
          {isComplete ? (
            <CheckCircle2 className="w-5 h-5 text-green" />
          ) : (
            <Database className="w-5 h-5 text-blurple" />
          )}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-sm font-medium ${
                isComplete ? "text-green" : "text-blurple"
              }`}
            >
              {isComplete ? "Message sync complete" : "Syncing messages"}
            </span>
            {!isComplete && (
              <span className="text-xs text-text-muted tabular-nums">
                {elapsedStr} elapsed
              </span>
            )}
          </div>

          <p className="text-xs text-text-secondary mt-0.5 truncate">
            {status.message || "Preparing..."}
          </p>

          {/* Stats row */}
          <div className="flex items-center gap-4 mt-1.5 text-xs text-text-muted">
            {status.channelsTotal > 0 && (
              <span>
                Channels: {status.channelsDone}/{status.channelsTotal}
              </span>
            )}
            {status.messagesIndexed > 0 && (
              <span>
                Messages: {status.messagesIndexed.toLocaleString()}
              </span>
            )}
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-1.5 rounded-full bg-surface-active overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                isComplete ? "bg-green" : "bg-blurple"
              }`}
              style={{ width: `${Math.min(status.progress, 100)}%` }}
            />
          </div>
        </div>

        {/* Spinner or check */}
        <div className="flex-shrink-0">
          {!isComplete ? (
            <Loader2 className="w-4 h-4 text-blurple animate-spin" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-green" />
          )}
        </div>
      </div>
    </div>
  );
}
