"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Card, CardContent } from "@/components/ui/Card";
import { DataTable } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Dialog } from "@/components/ui/Dialog";
import { toast } from "sonner";
import { timeAgo } from "@/lib/utils";
import { Award, Plus, Quote, Trash2, Users } from "lucide-react";

interface BadgeInfo {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  earnedCount: number;
  requirementType: string;
  requirementValue: number;
}

interface QuoteInfo {
  id: number;
  authorUsername: string;
  authorId: string;
  content: string;
  createdAt: string;
}

interface TeamInfo {
  id: number;
  name: string;
  description: string;
  icon: string;
  ownerId: string;
  memberCount: number;
  createdAt: string;
}

export default function PersonalizationPage() {
  const [tab, setTab] = useState("badges");

  const tabs = [
    { id: "badges", label: "Badges", icon: <Award className="w-4 h-4" /> },
    { id: "quotes", label: "Quotes", icon: <Quote className="w-4 h-4" /> },
    { id: "teams", label: "Teams", icon: <Users className="w-4 h-4" /> },
  ];

  return (
    <div>
      <PageHeader title="Personalization" description="Manage badges, quotes, and teams" />
      <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} className="mb-6" />

      {tab === "badges" && <BadgeManager />}
      {tab === "quotes" && <QuoteManager />}
      {tab === "teams" && <TeamManager />}
    </div>
  );
}

function BadgeManager() {
  const [badges, setBadges] = useState<BadgeInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreator, setShowCreator] = useState(false);
  const [newBadge, setNewBadge] = useState({ name: "", description: "", icon: "🏅", color: "#5865F2" });

  const fetchBadges = async () => {
    setLoading(true);
    try {
      const text = await fetch("/api/badges").then(r => r.text());
      const data = text ? JSON.parse(text) : {};
      setBadges(data.badges || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBadges(); }, []);

  const handleCreate = async () => {
    try {
      const res = await fetch("/api/badges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBadge),
      });
      if (res.ok) {
        toast.success("Badge created");
        setShowCreator(false);
        setNewBadge({ name: "", description: "", icon: "🏅", color: "#5865F2" });
        fetchBadges();
      } else {
        toast.error("Failed to create badge");
      }
    } catch {
      toast.error("Error creating badge");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/badges?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Badge deleted");
        fetchBadges();
      } else {
        toast.error("Failed to delete badge");
      }
    } catch {
      toast.error("Error deleting badge");
    }
  };

  return (
    <>
      {badges.length === 0 && !loading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Award className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">No Badges Yet</h3>
            <p className="text-sm text-text-secondary mb-4">Create custom badges for your community.</p>
            <Button variant="primary" onClick={() => setShowCreator(true)}>
              <Plus className="w-4 h-4" /> Create First Badge
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {badges.map((badge) => (
            <Card key={badge.id} className="hover:border-blurple/50 transition-colors">
              <CardContent className="py-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{badge.icon}</div>
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">{badge.name}</h3>
                      <p className="text-xs text-text-secondary mt-0.5">{badge.description}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">{badge.earnedCount} earned</span>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(badge.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-red" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Button variant="primary" onClick={() => setShowCreator(true)}>
        <Plus className="w-4 h-4" /> Create Badge
      </Button>

      <Dialog open={showCreator} onClose={() => setShowCreator(false)} title="Create New Badge" size="md">
        <div className="space-y-4">
          <Input label="Badge Name" value={newBadge.name} onChange={(e) => setNewBadge({ ...newBadge, name: e.target.value })} placeholder="e.g., Bug Hunter" />
          <Input label="Emoji" value={newBadge.icon} onChange={(e) => setNewBadge({ ...newBadge, icon: e.target.value })} placeholder="🏅" />
          <Input label="Description" value={newBadge.description} onChange={(e) => setNewBadge({ ...newBadge, description: e.target.value })} placeholder="How this badge is earned" />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowCreator(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreate} disabled={!newBadge.name}>Create</Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

function QuoteManager() {
  const [quotes, setQuotes] = useState<QuoteInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchQuotes = async () => {
    setLoading(true);
    try {
      const text = await fetch("/api/quotes").then(r => r.text());
      const data = text ? JSON.parse(text) : {};
      setQuotes(data.quotes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchQuotes(); }, []);

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/quotes?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Quote deleted");
        fetchQuotes();
      } else {
        toast.error("Failed to delete quote");
      }
    } catch {
      toast.error("Error deleting quote");
    }
  };

  return (
    <DataTable
      columns={[
        { key: "authorUsername", header: "Author", render: (q: QuoteInfo) => <span className="text-sm text-text-primary">{q.authorUsername}</span> },
        {
          key: "content", header: "Quote",
          render: (q: QuoteInfo) => (
            <blockquote className="text-sm text-text-secondary max-w-[400px] italic border-l-2 border-blurple pl-3 py-0.5">
              &ldquo;{q.content}&rdquo;
            </blockquote>
          ),
        },
        { key: "createdAt", header: "Date", render: (q: QuoteInfo) => <span className="text-sm text-text-muted">{timeAgo(q.createdAt)}</span> },
        {
          key: "actions", header: "",
          render: (q: QuoteInfo) => (
            <Button variant="ghost" size="sm" onClick={() => handleDelete(q.id)}>
              <Trash2 className="w-3.5 h-3.5 text-red" />
            </Button>
          ),
        },
      ]}
      data={quotes}
      keyField="id"
      loading={loading}
      pageSize={10}
      emptyMessage="No quotes saved yet."
    />
  );
}

function TeamManager() {
  const [teams, setTeams] = useState<TeamInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreator, setShowCreator] = useState(false);
  const [newTeam, setNewTeam] = useState({ name: "", description: "", icon: "👥", ownerId: "" });

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const text = await fetch("/api/teams").then(r => r.text());
      const data = text ? JSON.parse(text) : {};
      setTeams(data.teams || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTeams(); }, []);

  const handleCreate = async () => {
    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTeam),
      });
      if (res.ok) {
        toast.success("Team created");
        setShowCreator(false);
        setNewTeam({ name: "", description: "", icon: "👥", ownerId: "" });
        fetchTeams();
      } else {
        toast.error("Failed to create team");
      }
    } catch {
      toast.error("Error creating team");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/teams?id=${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Team deleted");
        fetchTeams();
      } else {
        toast.error("Failed to delete team");
      }
    } catch {
      toast.error("Error deleting team");
    }
  };

  return (
    <div>
      {teams.length === 0 && !loading ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Users className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">No Teams Yet</h3>
            <p className="text-sm text-text-secondary mb-4">Create teams for your community.</p>
            <Button variant="primary" onClick={() => setShowCreator(true)}>
              <Plus className="w-4 h-4" /> Create First Team
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {teams.map((team) => (
            <Card key={team.id} className="hover:border-blurple/50 transition-colors">
              <CardContent className="py-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{team.icon}</span>
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">{team.name}</h3>
                      <p className="text-xs text-text-secondary mt-0.5">{team.description}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(team.id)}>
                    <Trash2 className="w-3.5 h-3.5 text-red" />
                  </Button>
                </div>
                <div className="text-xs text-text-muted">
                  {team.memberCount} members
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Button variant="primary" onClick={() => setShowCreator(true)}>
        <Plus className="w-4 h-4" /> Create Team
      </Button>

      <Dialog open={showCreator} onClose={() => setShowCreator(false)} title="Create New Team" size="md">
        <div className="space-y-4">
          <Input label="Team Name" value={newTeam.name} onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })} placeholder="e.g., Alpha Squad" />
          <Input label="Description" value={newTeam.description} onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })} placeholder="What this team is about" />
          <Input label="Icon" value={newTeam.icon} onChange={(e) => setNewTeam({ ...newTeam, icon: e.target.value })} placeholder="👥" />
          <Input label="Owner Discord ID" value={newTeam.ownerId} onChange={(e) => setNewTeam({ ...newTeam, ownerId: e.target.value })} placeholder="Discord user ID" />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setShowCreator(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleCreate} disabled={!newTeam.name || !newTeam.ownerId}>Create</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
