"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { DataTable } from "@/components/shared/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Switch } from "@/components/ui/Switch";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Dialog } from "@/components/ui/Dialog";
import { toast } from "sonner";
import { formatNumber } from "@/lib/utils";
import {
  Zap, Command, Plus, GripVertical, Gift, Calendar, BellRing,
  Image, Music, Video, MessageSquare, Hash, Smile, Shield,
} from "lucide-react";

interface Command {
  id: number;
  trigger: string;
  response: string;
  enabled: boolean;
  cooldown: number;
  embedEnabled: boolean;
  embedTitle: string;
  embedColor: string;
  uses?: number;
}

export default function AutomationPage() {
  const [tab, setTab] = useState("commands");

  const tabs = [
    { id: "commands", label: "Custom Commands", icon: <Command className="w-4 h-4" /> },
    { id: "welcome", label: "Welcome Designer", icon: <Smile className="w-4 h-4" /> },
    { id: "autoRoles", label: "Auto Roles", icon: <Shield className="w-4 h-4" /> },
    { id: "reactionRoles", label: "Reaction Roles", icon: <Smile className="w-4 h-4" /> },
    { id: "scheduled", label: "Scheduled Messages", icon: <Calendar className="w-4 h-4" /> },
    { id: "polls", label: "Polls & Giveaways", icon: <Gift className="w-4 h-4" /> },
  ];

  return (
    <div>
      <PageHeader title="Automation" description="Custom commands, auto-roles, welcome messages, and more">
        <Button variant="primary"><Plus className="w-4 h-4" /> New</Button>
      </PageHeader>
      <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} className="mb-6" />

      {tab === "commands" && <CustomCommands />}
      {tab === "welcome" && <WelcomeDesigner />}
      {tab === "autoRoles" && <AutoRoles />}
      {tab === "reactionRoles" && <ReactionRoles />}
      {tab === "scheduled" && <ScheduledMessages />}
      {tab === "polls" && <PollsGiveaways />}
    </div>
  );
}

function CustomCommands() {
  const [commands, setCommands] = useState<Command[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    fetch("/api/commands")
      .then(safeJson)
      .then((data) => { if (!cancelled) setCommands(data.commands || []); })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-20 bg-surface rounded-lg animate-pulse" />
          ))}
        </div>
      ) : commands.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Command className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">No Custom Commands</h3>
            <p className="text-sm text-text-secondary mb-4">Create custom commands for your server members.</p>
            <Button variant="primary" onClick={() => setShowEditor(true)}><Plus className="w-4 h-4" /> Create Command</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 mb-6">
          {commands.map((cmd) => (
            <div key={cmd.id} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border hover:border-border-strong transition-colors">
              <div>
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono text-text-link bg-surface px-2 py-0.5 rounded">{cmd.trigger}</code>
                  <Badge variant={cmd.enabled ? "success" : "default"}>{cmd.enabled ? "Active" : "Disabled"}</Badge>
                </div>
                <p className="text-sm text-text-secondary mt-1 max-w-lg">{cmd.response}</p>
                {cmd.uses !== undefined && <p className="text-xs text-text-muted mt-1">{formatNumber(cmd.uses)} uses</p>}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm">Edit</Button>
                <Switch checked={cmd.enabled} onCheckedChange={() => {}} />
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={showEditor} onClose={() => setShowEditor(false)} title="New Custom Command" size="md">
        <div className="space-y-4">
          <Input label="Command Name" placeholder="!commandname" />
          <Input label="Response" placeholder="Response text. Use {user}, {channel}, {server} for variables." />
          <Input label="Aliases (comma-separated)" placeholder="!alias1, !alias2" />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowEditor(false)}>Cancel</Button>
            <Button variant="primary">Create</Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

function WelcomeDesigner() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome Message Designer</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Input label="Welcome Channel" placeholder="Select a channel" />
            <p className="text-xs text-text-muted mt-1">Channel where welcome messages are sent</p>
          </div>
          <div>
            <Input label="Leave Channel (optional)" placeholder="Select a channel" />
            <p className="text-xs text-text-muted mt-1">Channel for goodbye messages</p>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-text-secondary mb-1">Welcome Message</label>
          <textarea
            className="w-full h-24 bg-background border border-border rounded-md p-3 text-sm text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-blurple/50 font-mono"
            defaultValue="👋 Welcome {user} to {server}! You are member #{memberCount}!"
          />
          <p className="text-xs text-text-muted mt-1">Variables: {"{user}"}, {"{server}"}, {"{memberCount}"}</p>
        </div>
        <div className="flex items-center gap-4">
          <Switch checked={true} onCheckedChange={() => {}} />
          <span className="text-sm text-text-primary">Send welcome message to new members</span>
        </div>
      </CardContent>
    </Card>
  );
}

function AutoRoles() {
  const roles = [
    { name: "New Member", delay: "0m", enabled: true },
    { name: "Verified", delay: "10m", enabled: true },
    { name: "Member", delay: "1h", enabled: false },
  ];

  return (
    <div className="space-y-3">
      {roles.map((role) => (
        <div key={role.name} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border">
          <div className="flex items-center gap-3">
            <GripVertical className="w-4 h-4 text-text-muted cursor-grab" />
            <div>
              <p className="text-sm font-medium text-text-primary">{role.name}</p>
              <p className="text-xs text-text-muted">Delay: {role.delay}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Select
              options={[{ label: "0 minutes", value: "0" }, { label: "5 minutes", value: "5" }, { label: "10 minutes", value: "10" }]}
              value="0"
              onChange={() => {}}
              className="w-32"
            />
            <Switch checked={role.enabled} onCheckedChange={() => {}} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ReactionRoles() {
  return (
    <Card>
      <CardContent className="py-12 text-center">
        <Smile className="w-12 h-12 text-text-muted mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-text-primary mb-2">Reaction Roles</h3>
        <p className="text-sm text-text-secondary mb-4">Configure messages where users can react to get roles.</p>
        <Button variant="primary"><Plus className="w-4 h-4" /> Create Reaction Role Message</Button>
      </CardContent>
    </Card>
  );
}

function ScheduledMessages() {
  const schedules = [
    { message: "Good morning everyone! ☀️", channel: "#general", schedule: "Every day at 08:00", enabled: true },
    { message: "Don't forget our event tonight!", channel: "#announcements", schedule: "Every Friday at 18:00", enabled: true },
  ];

  return (
    <div className="space-y-3">
      {schedules.map((s, i) => (
        <div key={i} className="flex items-center justify-between p-4 bg-background rounded-lg border border-border">
          <div>
            <p className="text-sm text-text-primary">{s.message}</p>
            <div className="flex gap-2 mt-1">
              <Badge variant="default">#{s.channel}</Badge>
              <span className="text-xs text-text-muted">{s.schedule}</span>
            </div>
          </div>
          <Switch checked={s.enabled} onCheckedChange={() => {}} />
        </div>
      ))}
    </div>
  );
}

function PollsGiveaways() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <Card>
        <CardHeader><CardTitle>Active Polls</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 bg-background rounded-lg border border-border">
              <p className="text-sm font-medium text-text-primary">What game should we play next?</p>
              <div className="mt-2 space-y-1">
                {["Valorant (12 votes)", "Minecraft (8 votes)", "Among Us (5 votes)"].map((o) => (
                  <div key={o} className="text-xs text-text-secondary">{o}</div>
                ))}
              </div>
            </div>
          </div>
          <Button variant="primary" size="sm" className="mt-3">Create Poll</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Active Giveaways</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 bg-background rounded-lg border border-border">
              <p className="text-sm font-medium text-text-primary">🎉 Nitro Giveaway</p>
              <p className="text-xs text-text-secondary mt-1">Ends in 2h 34m • 47 entries</p>
            </div>
          </div>
          <Button variant="primary" size="sm" className="mt-3">Create Giveaway</Button>
        </CardContent>
      </Card>
    </div>
  );
}


