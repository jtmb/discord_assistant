"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Shield, Ban, MicOff, UserX, AlertTriangle, Clock, Search, Plus, Trash2 } from "lucide-react";
import { timeAgo } from "@/lib/utils";
import { toast } from "sonner";

interface Infraction {
  id: number;
  memberUsername: string;
  moderatorUsername: string;
  type: string;
  reason: string;
  duration: number | null;
  createdAt: string;
  active: boolean;
}

interface AutomodRule {
  id: number;
  name: string;
  type: string;
  config: string;
  action: string;
  enabled: number;
}

interface AuditEntry {
  id: number;
  actionType: string;
  executorId: string | null;
  targetId: string | null;
  reason: string;
  changes: string;
  createdAt: string;
}

interface Appeal {
  id: number;
  memberId: string;
  memberUsername: string;
  infractionType: string;
  reason: string;
  status: string;
  moderatorNotes: string;
  createdAt: string;
}

interface SlowmodeChannel {
  id: string;
  name: string;
  type: number;
  slowmode: number;
}

const infractionTypes: Record<string, { label: string; icon: React.ReactNode; variant: "danger" | "warning" | "default" }> = {
  warn: { label: "Warning", icon: <AlertTriangle className="w-4 h-4" />, variant: "warning" },
  mute: { label: "Mute", icon: <MicOff className="w-4 h-4" />, variant: "warning" },
  kick: { label: "Kick", icon: <UserX className="w-4 h-4" />, variant: "danger" },
  ban: { label: "Ban", icon: <Ban className="w-4 h-4" />, variant: "danger" },
};

export default function ModerationPage() {
  const [tab, setTab] = useState("infractions");
  const [infractions, setInfractions] = useState<Infraction[]>([]);
  const [automodRules, setAutomodRules] = useState<AutomodRule[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [appealsList, setAppealsList] = useState<Appeal[]>([]);
  const [slowmodeChannels, setSlowmodeChannels] = useState<SlowmodeChannel[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newInfraction, setNewInfraction] = useState({ memberId: "", type: "warn", reason: "", duration: "" });

  useEffect(() => {
    let cancelled = false;
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    fetch("/api/moderation/infractions")
      .then(safeJson)
      .then((data) => { if (!cancelled) setInfractions(data.infractions || []); })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Fetch data for other tabs
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    (async () => {
      try {
        if (tab === "automod") {
          const data = await fetch("/api/moderation/automod").then(safeJson);
          if (!cancelled) setAutomodRules(data.rules || []);
        } else if (tab === "audit") {
          const data = await fetch("/api/moderation/audit").then(safeJson);
          if (!cancelled) setAuditEntries(data.entries || []);
        } else if (tab === "appeals") {
          const data = await fetch("/api/moderation/appeals").then(safeJson);
          if (!cancelled) setAppealsList(data.appeals || []);
        } else if (tab === "slowmode") {
          const data = await fetch("/api/moderation/slowmode").then(safeJson);
          if (!cancelled) setSlowmodeChannels(data.channels || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [tab]);

  const handleCreate = async () => {
    try {
      const res = await fetch("/api/moderation/infractions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newInfraction),
      });
      const safeJson = async (r: Response) => {
        const text = await r.text();
        if (!text) return {};
        try { return JSON.parse(text); } catch { return {}; }
      };
      if (res.ok) {
        toast.success("Infraction created");
        setShowCreateForm(false);
        const data = await safeJson(res);
        if (data.infraction) setInfractions((prev) => [data.infraction, ...prev]);
      } else {
        toast.error("Failed to create infraction");
      }
    } catch {
      toast.error("Error creating infraction");
    }
  };

  const tabs = [
    { id: "infractions", label: "Infractions", icon: <Shield className="w-4 h-4" /> },
    { id: "automod", label: "Auto-Mod Rules", icon: <AlertTriangle className="w-4 h-4" /> },
    { id: "audit", label: "Audit Log", icon: <Search className="w-4 h-4" /> },
    { id: "appeals", label: "Ban Appeals", icon: <Ban className="w-4 h-4" /> },
    { id: "slowmode", label: "Slowmode", icon: <Clock className="w-4 h-4" /> },
  ];

  return (
    <div>
      <PageHeader title="Moderation" description="Manage infractions, auto-mod rules, and audit logs">
        <Button variant="primary" onClick={() => setShowCreateForm(true)}>
          <Plus className="w-4 h-4" /> New Infraction
        </Button>
      </PageHeader>

      <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} className="mb-6" />

      {tab === "infractions" && (
        <DataTable
          columns={[
            {
              key: "type", header: "Type",
              render: (i: Infraction) => {
                const t = infractionTypes[i.type] || { label: i.type, icon: null, variant: "default" as const };
                return <Badge variant={t.variant}>{t.label}</Badge>;
              },
            },
            { key: "memberUsername", header: "Member", render: (i: Infraction) => <span className="text-text-primary">{i.memberUsername}</span> },
            { key: "moderatorUsername", header: "Moderator", render: (i: Infraction) => <span className="text-text-secondary">{i.moderatorUsername}</span> },
            { key: "reason", header: "Reason", render: (i: Infraction) => <span className="text-sm text-text-secondary max-w-[200px] truncate block">{i.reason || "No reason"}</span> },
            { key: "createdAt", header: "Date", render: (i: Infraction) => timeAgo(i.createdAt) },
            {
              key: "actions", header: "",
              render: (i: Infraction) => (
                <div className="flex gap-1">
                  {i.active && (
                    <Button variant="ghost" size="sm" onClick={() => toast.info("Revoke not yet implemented")}>
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  )}
                </div>
              ),
            },
          ]}
          data={infractions}
          keyField="id"
          loading={loading}
          pageSize={15}
          emptyMessage="No infractions recorded. A clean server is a happy server!"
        />
      )}

      {tab === "automod" && (
        <>
          {automodRules.length === 0 && !loading ? (
            <Card>
              <CardContent className="py-12 text-center">
                <AlertTriangle className="w-12 h-12 text-text-muted mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-text-primary mb-2">No Auto-Mod Rules</h3>
                <p className="text-sm text-text-secondary mb-4">Create rules to automatically moderate messages.</p>
                <Button variant="primary" onClick={() => toast.info("Rule creation coming soon")}>
                  <Plus className="w-4 h-4" /> Create Rule
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {automodRules.map((rule) => (
                <div key={rule.id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border">
                  <div>
                    <h4 className="text-sm font-medium text-text-primary">{rule.name}</h4>
                    <p className="text-xs text-text-secondary mt-0.5">Type: {rule.type} &middot; Action: {rule.action}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={rule.enabled ? "success" : "default"}>{rule.enabled ? "Active" : "Disabled"}</Badge>
                    <Button variant="ghost" size="sm" onClick={() => toast.info("Configure not yet implemented")}>Configure</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "audit" && (
        <DataTable
          columns={[
            { key: "actionType", header: "Action", render: (e: AuditEntry) => <Badge variant="default">{e.actionType}</Badge> },
            { key: "executorId", header: "Executor", render: (e: AuditEntry) => <span className="text-sm text-text-primary">{e.executorId || "System"}</span> },
            { key: "targetId", header: "Target", render: (e: AuditEntry) => <span className="text-sm text-text-secondary">{e.targetId || "—"}</span> },
            { key: "reason", header: "Reason", render: (e: AuditEntry) => <span className="text-sm text-text-secondary max-w-[200px] truncate block">{e.reason || "No reason"}</span> },
            { key: "createdAt", header: "Date", render: (e: AuditEntry) => timeAgo(e.createdAt) },
          ]}
          data={auditEntries}
          keyField="id"
          loading={loading}
          pageSize={20}
          emptyMessage="No audit log entries yet. Moderation actions will appear here."
        />
      )}

      {tab === "appeals" && (
        <DataTable
          columns={[
            { key: "memberUsername", header: "Member", render: (a: Appeal) => <span className="text-text-primary">{a.memberUsername}</span> },
            { key: "infractionType", header: "Type", render: (a: Appeal) => <Badge variant="warning">{a.infractionType}</Badge> },
            { key: "reason", header: "Appeal Reason", render: (a: Appeal) => <span className="text-sm text-text-secondary max-w-[250px] truncate block">{a.reason}</span> },
            { key: "status", header: "Status", render: (a: Appeal) => {
              const colors: Record<string, "warning" | "success" | "danger"> = { pending: "warning", approved: "success", denied: "danger" };
              return <Badge variant={colors[a.status] || "default"}>{a.status}</Badge>;
            }},
            { key: "createdAt", header: "Filed", render: (a: Appeal) => timeAgo(a.createdAt) },
            {
              key: "actions", header: "",
              render: (a: Appeal) => a.status === "pending" ? (
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => toast.info("Approve not yet implemented")}>Approve</Button>
                  <Button variant="ghost" size="sm" onClick={() => toast.info("Deny not yet implemented")}>Deny</Button>
                </div>
              ) : null,
            },
          ]}
          data={appealsList}
          keyField="id"
          loading={loading}
          pageSize={15}
          emptyMessage="No ban appeals. A happy server is a happy server!"
        />
      )}

      {tab === "slowmode" && (
        <DataTable
          columns={[
            { key: "name", header: "Channel", render: (c: SlowmodeChannel) => <span className="text-text-primary">#{c.name}</span> },
            {
              key: "type", header: "Type",
              render: (c: SlowmodeChannel) => <Badge variant="default">{c.type === 0 ? "Text" : c.type === 2 ? "Voice" : "Other"}</Badge>,
            },
            {
              key: "slowmode", header: "Slowmode",
              render: (c: SlowmodeChannel) => (
                <span className="text-sm text-text-secondary">
                  {c.slowmode > 0 ? `${c.slowmode}s per message` : <span className="text-text-muted">Off</span>}
                </span>
              ),
            },
            {
              key: "actions", header: "",
              render: (c: SlowmodeChannel) => c.type === 0 ? (
                <Button variant="ghost" size="sm" onClick={() => toast.info("Edit slowmode not yet implemented")}>Edit</Button>
              ) : null,
            },
          ]}
          data={slowmodeChannels}
          keyField="id"
          loading={loading}
          pageSize={20}
          emptyMessage="No channels found."
        />
      )}

      {/* Create Infraction Dialog */}
      <Dialog open={showCreateForm} onClose={() => setShowCreateForm(false)} title="New Infraction" size="md">
        <div className="space-y-4">
          <Input label="Member ID" value={newInfraction.memberId} onChange={(e) => setNewInfraction({ ...newInfraction, memberId: e.target.value })} placeholder="Discord user ID" />
          <div className="space-y-2">
            <label className="text-sm font-medium text-text-secondary">Type</label>
          <Select
            options={[
              { label: "Warning", value: "warn" },
              { label: "Mute", value: "mute" },
              { label: "Kick", value: "kick" },
              { label: "Ban", value: "ban" },
            ]}
            value={newInfraction.type}
            onChange={(v) => setNewInfraction({ ...newInfraction, type: v })}
          />
          </div>
          <Input label="Reason" value={newInfraction.reason} onChange={(e) => setNewInfraction({ ...newInfraction, reason: e.target.value })} placeholder="Reason for infraction" />
          {(newInfraction.type === "mute" || newInfraction.type === "ban") && (
            <Input label="Duration (minutes, optional)" value={newInfraction.duration} onChange={(e) => setNewInfraction({ ...newInfraction, duration: e.target.value })} placeholder="Leave empty for permanent" type="number" />
          )}
          <div className="flex gap-2 justify-end pt-2">
            <Button variant="secondary" onClick={() => setShowCreateForm(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleCreate}>Create Infraction</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
