"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { toast } from "sonner";
import { formatNumber, timeAgo } from "@/lib/utils";
import {
  ScrollText, Filter, Search, Trash2, BellRing, Wifi, WifiOff, Webhook,
  MessageSquare, UserPlus, UserX, Edit3, Shield, Settings,
} from "lucide-react";

interface LogEntry {
  id: string;
  type: string;
  guildId: string;
  userId: string;
  targetId: string | null;
  channelId: string | null;
  data: Record<string, unknown>;
  createdAt: string;
}

const LOG_ICONS: Record<string, React.ReactNode> = {
  message_sent: <MessageSquare className="w-4 h-4" />,
  message_deleted: <Trash2 className="w-4 h-4" />,
  message_edited: <Edit3 className="w-4 h-4" />,
  member_joined: <UserPlus className="w-4 h-4" />,
  member_left: <UserX className="w-4 h-4" />,
  moderation: <Shield className="w-4 h-4" />,
  settings: <Settings className="w-4 h-4" />,
};

const LOG_COLORS: Record<string, "success" | "danger" | "warning" | "default"> = {
  message_sent: "default",
  message_deleted: "danger",
  message_edited: "warning",
  member_joined: "success",
  member_left: "danger",
  moderation: "danger",
  settings: "default",
};

export default function LoggingPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [sseConnected, setSseConnected] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    fetch("/api/logging/event-logs")
      .then(safeJson)
      .then((data) => { if (!cancelled) setLogs(data.logs || []); })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false); });

    // SSE connection for real-time logs
    const eventSource = new EventSource("/api/sse/logs");
    eventSource.onopen = () => { if (!cancelled) setSseConnected(true); };
    eventSource.onerror = () => { if (!cancelled) setSseConnected(false); };
    eventSource.addEventListener("event_log", (e) => {
      if (cancelled) return;
      try {
        const newLog = JSON.parse(e.data);
        setLogs((prev) => [newLog, ...prev].slice(0, 200));
      } catch {}
    });

    return () => { cancelled = true; eventSource.close(); };
  }, []);

  return (
    <div>
      <PageHeader title="Event Logging" description="Real-time server event tracking and audit trail">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm">
            <span className={`w-2 h-2 rounded-full ${sseConnected ? "bg-green" : "bg-red"}`} />
            <span className="text-text-secondary">Real-time {sseConnected ? "Connected" : "Disconnected"}</span>
          </div>
        </div>
      </PageHeader>

      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            placeholder="Filter logs..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="pl-9 pr-3 py-2 bg-background border border-border rounded-md text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-blurple/50 w-full"
          />
        </div>
        <Select
          options={[
            { label: "All Events", value: "" },
            { label: "Messages", value: "message_sent" },
            { label: "Deleted", value: "message_deleted" },
            { label: "Edited", value: "message_edited" },
            { label: "Joins", value: "member_joined" },
            { label: "Leaves", value: "member_left" },
            { label: "Moderation", value: "moderation" },
          ]}
          value=""
          onChange={() => {}}
          className="w-40"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Event Log Stream
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => setLogs([])}>
                <Trash2 className="w-4 h-4" /> Clear
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-background rounded animate-pulse" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-12">
              <ScrollText className="w-12 h-12 text-text-muted mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-text-primary mb-2">No Events Yet</h3>
              <p className="text-sm text-text-secondary">Events will appear here in real-time as they occur.</p>
            </div>
          ) : (
            <div className="space-y-1 max-h-[600px] overflow-y-auto font-mono text-sm">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-2 rounded hover:bg-background transition-colors group"
                >
                  <div className="mt-0.5 text-text-muted">
                    {LOG_ICONS[log.type] || <ScrollText className="w-4 h-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant={LOG_COLORS[log.type] || "default"} className="text-[10px]">
                        {log.type}
                      </Badge>
                      <span className="text-xs text-text-muted">{timeAgo(log.createdAt)}</span>
                    </div>
                    <p className="text-xs text-text-secondary mt-0.5 truncate">
                      {JSON.stringify(log.data).slice(0, 120)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Webhook Configuration */}
      <Card className="mt-6">
        <CardHeader><CardTitle>Webhook Integration</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <Input label="Webhook URL" placeholder="https://discord.com/api/webhooks/..." icon={<Webhook className="w-4 h-4" />} />
              <p className="text-xs text-text-muted mt-1">Send event logs to an external webhook or Discord channel</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">Events to forward</label>
              <div className="space-y-2">
                {["message_deleted", "member_joined", "member_left", "moderation"].map((evt) => (
                  <div key={evt} className="flex items-center justify-between">
                    <span className="text-sm text-text-primary">{evt}</span>
                    <Switch checked={evt !== "member_left"} onCheckedChange={() => {}} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
