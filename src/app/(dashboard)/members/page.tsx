"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Card, CardContent } from "@/components/ui/Card";
import { Dialog } from "@/components/ui/Dialog";
import { Search, Filter, UserPlus, Shield, AlertTriangle } from "lucide-react";
import { formatNumber, timeAgo, isNewAccount, isSuspiciousAccount } from "@/lib/utils";

interface Member {
  id: string;
  username: string;
  avatar: string | null;
  nickname: string | null;
  joinedAt: string;
  lastActive: string;
  isBot: boolean;
  xp: number;
  level: number;
  messageCount: number;
  notes: string;
  roles: Array<{ id: string; name: string; color: number }>;
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);

  useEffect(() => {
    let cancelled = false;
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    fetch("/api/members")
      .then(safeJson)
      .then((data) => { if (!cancelled) setMembers(data.members || []); })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Extract unique roles from all members for the filter dropdown
  const allRoles = Array.from(
    new Map(
      members.flatMap(m => m.roles || []).map(r => [r.id, r])
    ).values()
  ).sort((a, b) => a.name.localeCompare(b.name));

  const filtered = members.filter((m) => {
    if (search && !m.username.toLowerCase().includes(search.toLowerCase())) return false;
    if (roleFilter && !(m.roles || []).some(r => r.id === roleFilter)) return false;
    return true;
  });

  return (
    <div>
      <PageHeader title="Members" description={`${members.length} total members`}>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              placeholder="Search members..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-3 py-2 bg-background border border-border rounded-md text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-blurple/50 w-56"
            />
          </div>
          <Select
            options={[
              { label: "All Roles", value: "" },
              ...allRoles.map(r => ({ label: r.name, value: r.id })),
            ]}
            value={roleFilter}
            onChange={setRoleFilter}
            className="w-40"
            placeholder="Role"
          />
        </div>
      </PageHeader>

      <DataTable
        columns={[
          {
            key: "user",
            header: "User",
            render: (m: Member) => (
              <div className="flex items-center gap-3">
                <Avatar src={m.avatar} userId={m.id} alt={m.username} size="md" status={m.lastActive ? "online" : "offline"} showStatus />
                <div>
                  <div className="font-medium text-text-primary">{m.username}</div>
                  {m.nickname && <div className="text-xs text-text-secondary">{m.nickname}</div>}
                  <div className="flex gap-1 mt-0.5">
                    {(m.roles || []).slice(0, 3).map((r: { id: string; name: string; color: number }) => (
                      <Badge key={r.id} variant="default" className="text-[10px] px-1.5">
                        <span className="w-1.5 h-1.5 rounded-full mr-1 inline-block" style={{ backgroundColor: r.color ? `#${r.color.toString(16)}` : "#99AAB5" }} />
                        {r.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ),
          },
          { key: "joinedAt", header: "Joined", render: (m: Member) => <span className="text-sm text-text-secondary">{timeAgo(m.joinedAt)}</span> },
          { key: "level", header: "Level", render: (m: Member) => <span className="font-mono text-sm text-text-secondary">Lv. {m.level}</span> },
          { key: "messageCount", header: "Messages", render: (m: Member) => formatNumber(m.messageCount) },
          {
            key: "risk",
            header: "Risk",
            render: (m: Member) => {
              const isNew = isNewAccount(new Date(m.joinedAt));
              return isNew ? <Badge variant="warning"><AlertTriangle className="w-3 h-3 mr-1" />New</Badge> : <span className="text-sm text-text-muted">—</span>;
            },
          },
          {
            key: "actions",
            header: "",
            render: (m: Member) => (
              <Button variant="ghost" size="sm" onClick={() => setSelectedMember(m)}>
                View
              </Button>
            ),
          },
        ]}
        data={filtered}
        keyField="id"
        loading={loading}
        pageSize={20}
      />

      {/* Member Detail Dialog */}
      <Dialog
        open={!!selectedMember}
        onClose={() => setSelectedMember(null)}
        title={selectedMember?.username || "Member Details"}
        size="lg"
      >
        {selectedMember && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <Avatar src={selectedMember.avatar} userId={selectedMember.id} alt={selectedMember.username} size="xl" />
              <div>
                <h3 className="text-xl font-bold text-text-primary">{selectedMember.username}</h3>
                <p className="text-sm text-text-secondary">ID: {selectedMember.id}</p>
                <p className="text-sm text-text-secondary">Joined {timeAgo(selectedMember.joinedAt)}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Card><CardContent className="text-center py-3"><div className="text-2xl font-bold text-text-primary">{selectedMember.level}</div><div className="text-xs text-text-muted">Level</div></CardContent></Card>
              <Card><CardContent className="text-center py-3"><div className="text-2xl font-bold text-text-primary">{formatNumber(selectedMember.xp)}</div><div className="text-xs text-text-muted">XP</div></CardContent></Card>
              <Card><CardContent className="text-center py-3"><div className="text-2xl font-bold text-text-primary">{formatNumber(selectedMember.messageCount)}</div><div className="text-xs text-text-muted">Messages</div></CardContent></Card>
            </div>
            <div>
              <h4 className="text-sm font-medium text-text-secondary mb-2">Notes</h4>
              <textarea
                className="w-full h-20 bg-background border border-border rounded-md p-3 text-sm text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-blurple/50"
                placeholder="Add internal notes..."
                defaultValue={selectedMember.notes}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="secondary" onClick={() => setSelectedMember(null)}>Close</Button>
              <Button variant="primary">Save Notes</Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
