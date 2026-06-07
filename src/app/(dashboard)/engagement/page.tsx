"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { DataTable } from "@/components/shared/DataTable";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { StatCard } from "@/components/shared/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Switch } from "@/components/ui/Switch";
import { formatNumber } from "@/lib/utils";
import {
  TrendingUp, Star, Trophy, Cake, CalendarDays, Mic2,
  Activity, Award, Flame,
} from "lucide-react";

interface LeaderboardMember {
  rank: number;
  id: string;
  username: string;
  avatar: string | null;
  xp: number;
  level: number;
  messages: number;
}

interface VoiceStats {
  totalHours: number;
  activeChannels: number;
  avgSessionMinutes: number;
  peakUsers: number;
}

interface StreakMember {
  id: string;
  username: string;
  avatar: string | null;
  streak: number;
  messageCount: number;
}

interface EngagementBadge {
  id: number;
  name: string;
  description: string;
  icon: string;
  color: string;
  earnedCount: number;
}

interface BirthdayInfo {
  memberId: string;
  username: string;
  avatar: string | null;
  month: number;
  day: number;
}

export default function EngagementPage() {
  const [tab, setTab] = useState("leaderboard");
  const [leaderboard, setLeaderboard] = useState<LeaderboardMember[]>([]);
  const [voiceStats, setVoiceStats] = useState<VoiceStats | null>(null);
  const [streaks, setStreaks] = useState<StreakMember[]>([]);
  const [badgesList, setBadgesList] = useState<EngagementBadge[]>([]);
  const [birthdaysList, setBirthdaysList] = useState<BirthdayInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    fetch("/api/engagement/leaderboard")
      .then(safeJson)
      .then((data) => {
        if (!cancelled) {
          setLeaderboard((data.leaderboard || []).map((m: LeaderboardMember) => ({
            ...m,
            messages: m.messages ?? 0,
          })));
        }
      })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // Fetch data for engagement tabs
  useEffect(() => {
    let cancelled = false;
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    (async () => {
      setLoading(true);
      try {
        if (tab === "voice") {
          const data = await fetch("/api/engagement/voice").then(safeJson);
          if (!cancelled) setVoiceStats(data.stats || null);
        } else if (tab === "streaks") {
          const data = await fetch("/api/engagement/streaks").then(safeJson);
          if (!cancelled) setStreaks(data.streaks || []);
        } else if (tab === "badges") {
          const data = await fetch("/api/engagement/badges").then(safeJson);
          if (!cancelled) setBadgesList(data.badges || []);
        } else if (tab === "birthdays") {
          const data = await fetch("/api/engagement/birthdays").then(safeJson);
          if (!cancelled) setBirthdaysList(data.birthdays || []);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [tab]);

  const tabs = [
    { id: "leaderboard", label: "Leaderboard", icon: <Trophy className="w-4 h-4" /> },
    { id: "birthdays", label: "Birthdays", icon: <Cake className="w-4 h-4" /> },
    { id: "events", label: "Events", icon: <CalendarDays className="w-4 h-4" /> },
    { id: "voice", label: "Voice Stats", icon: <Mic2 className="w-4 h-4" /> },
    { id: "streaks", label: "Streaks", icon: <Flame className="w-4 h-4" /> },
    { id: "badges", label: "Badges", icon: <Award className="w-4 h-4" /> },
  ];

  return (
    <div>
      <PageHeader title="Engagement" description="Leaderboards, XP, birthdays, events, streaks, and voice stats" />
      <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} className="mb-6" />

      {tab === "leaderboard" && (
        <DataTable
          columns={[
            {
              key: "rank", header: "Rank",
              render: (m: LeaderboardMember) => {
                if (m.rank === 1) return <Trophy className="w-5 h-5 text-yellow" />;
                if (m.rank === 2) return <Trophy className="w-5 h-5 text-text-muted" />;
                if (m.rank === 3) return <Trophy className="w-5 h-5 text-amber-600" />;
                return <span className="text-sm text-text-muted font-mono">#{m.rank}</span>;
              },
            },
            {
              key: "user", header: "Member",
              render: (m: LeaderboardMember) => (
                <div className="flex items-center gap-3">
                  <Avatar src={m.avatar} userId={m.id} alt={m.username} size="md" />
                  <span className="text-sm text-text-primary">{m.username}</span>
                </div>
              ),
            },
            { key: "level", header: "Level", render: (m: LeaderboardMember) => <Badge variant="default">Lv. {m.level}</Badge> },
            { key: "xp", header: "XP", render: (m: LeaderboardMember) => formatNumber(m.xp) },
            { key: "messages", header: "Messages", render: (m: LeaderboardMember) => formatNumber(m.messages) },
          ]}
          data={leaderboard}
          keyField="id"
          pageSize={20}
          loading={loading}
          emptyMessage="No members found. Start chatting to earn XP!"
        />
      )}

      {tab === "birthdays" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle>Upcoming Birthdays</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3">
                {birthdaysList.slice(0, 10).map((b) => (
                  <div key={b.memberId} className="flex items-center gap-3 p-3 bg-background rounded-lg border border-border">
                    <Avatar src={b.avatar} userId={b.memberId} alt={b.username} size="sm" />
                    <span className="text-sm text-text-primary">{b.username}</span>
                    <span className="text-xs text-text-muted ml-auto">{["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][b.month-1]} {b.day}</span>
                  </div>
                ))}
                {birthdaysList.length === 0 && !loading && (
                  <p className="text-sm text-text-muted text-center py-4">No birthdays set. Members can use /birthday set.</p>
                )}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle>Birthday Config</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-primary">Birthday announcements</span>
                <Switch checked={true} onCheckedChange={() => {}} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-primary">Birthday role on birthday</span>
                <Switch checked={true} onCheckedChange={() => {}} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-text-primary">DM birthday wishes</span>
                <Switch checked={false} onCheckedChange={() => {}} />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === "events" && (
        <Card>
          <CardContent className="py-12 text-center">
            <CalendarDays className="w-12 h-12 text-text-muted mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">Server Events</h3>
            <p className="text-sm text-text-secondary">Create and manage server events. Discord event integration coming soon.</p>
          </CardContent>
        </Card>
      )}

      {tab === "voice" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard title="Total Voice Hours" value={voiceStats ? formatNumber(voiceStats.totalHours) : "—"} icon={<Mic2 className="w-5 h-5 text-blurple" />} />
          <StatCard title="Active VC Channels" value={voiceStats?.activeChannels ?? 0} icon={<Mic2 className="w-5 h-5 text-green" />} />
          <StatCard title="Avg Session" value={voiceStats ? `${voiceStats.avgSessionMinutes}m` : "—"} icon={<Activity className="w-5 h-5 text-yellow" />} />
          <StatCard title="Peak Voice Users" value={voiceStats?.peakUsers ?? 0} icon={<Mic2 className="w-5 h-5 text-fuchsia" />} />
        </div>
      )}

      {tab === "streaks" && (
        <Card>
          <CardHeader><CardTitle>Daily Message Streaks</CardTitle></CardHeader>
          <CardContent>
            {streaks.length === 0 && !loading ? (
              <p className="text-sm text-text-muted text-center py-8">No streaks yet. Send messages daily to build a streak!</p>
            ) : (
              <div className="space-y-3">
                {streaks.map((s) => (
                  <div key={s.id} className="flex items-center justify-between p-3 bg-background rounded-lg border border-border">
                    <div className="flex items-center gap-3">
                      <Avatar src={s.avatar} userId={s.id} alt={s.username} size="sm" />
                      <span className="text-sm text-text-primary">{s.username}</span>
                    </div>
                    <Badge variant="default">{s.streak} day streak 🔥</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {tab === "badges" && (
        badgesList.length === 0 && !loading ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Award className="w-12 h-12 text-text-muted mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-text-primary mb-2">No Badges Yet</h3>
              <p className="text-sm text-text-secondary">Create badges in the Personalization page to see them here.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {badgesList.map((badge) => (
              <Card key={badge.id} className="text-center hover:border-blurple/50 transition-colors cursor-pointer">
                <CardContent className="py-4">
                  <div className="text-3xl mb-2">{badge.icon}</div>
                  <p className="text-sm font-medium text-text-primary">{badge.name}</p>
                  <p className="text-xs text-text-muted mt-1">{badge.earnedCount} earned</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      )}
    </div>
  );
}
