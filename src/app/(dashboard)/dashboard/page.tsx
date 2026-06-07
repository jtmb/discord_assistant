"use client";

import { useState, useEffect, Fragment } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { StatCard } from "@/components/shared/StatCard";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { DataTable } from "@/components/shared/DataTable";
import { Skeleton } from "@/components/ui/Skeleton";
import { formatNumber } from "@/lib/utils";
import {
  Users,
  UserCheck,
  MessageSquare,
  Hash,
  TrendingUp,
  Activity,
  PieChart,
  Server,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart as RePie,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

const COLORS = ["#5865F2", "#57F287", "#FEE75C", "#ED4245", "#EB459E", "#00A8FC", "#72767D"];

interface DashboardData {
  totalMembers: number;
  onlineMembers: number;
  totalMessages: number;
  activeChannels: number;
  botCount: number;
  humanCount: number;
  memberGrowth: Array<{ date: string; joins: number; leaves: number; total: number }>;
  topChannels: Array<{ name: string; messages: number }>;
  roleDistribution: Array<{ name: string; count: number; color: number }>;
  topMembers: Array<{ id: string; username: string; messages: number; xp: number; level: number }>;
  activityHeatmap: Array<{ day: string; hour: number; count: number }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsGuild, setNeedsGuild] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    async function fetchData() {
      try {
        const settingsRes = await fetch("/api/settings/guild");
        const settingsData = await safeJson(settingsRes);
        const guildId = settingsData.settings?.["discord.guild_id"];

        if (!guildId) {
          if (!cancelled) { setNeedsGuild(true); setLoading(false); }
          return;
        }

        const res = await fetch("/api/stats/overview");
        if (res.ok && !cancelled) {
          setData(await safeJson(res));
        }
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchData();
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Server overview and analytics" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (needsGuild || !data) {
    return (
      <div>
        <PageHeader title="Dashboard" description="Server overview and analytics" />
        <Card>
          <CardContent className="py-12 text-center">
            <Server className="w-12 h-12 text-blurple mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-text-primary mb-2">
              {needsGuild ? "Select a Server" : "No Data Available"}
            </h3>
            <p className="text-sm text-text-secondary mb-6 max-w-md mx-auto">
              {needsGuild
                ? "Choose a Discord server you administer from the server picker in the top bar to get started."
                : "The bot hasn't synced data yet. Make sure the bot is running and connected to this server."}
            </p>
            <p className="text-xs text-text-muted">
              {needsGuild
                ? <>You must have <strong>Administrator</strong> or <strong>Manage Server</strong> permissions in the server.</>
                : <>Check the <strong>Bots</strong> tab in Settings to manage the bot.</>}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const heatmapData = data.activityHeatmap || [];
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div>
      <PageHeader title="Dashboard" description="Server overview and analytics" />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total Members"
          value={formatNumber(data.totalMembers)}
          icon={<Users className="w-5 h-5 text-blurple" />}
          trend={{ value: 12, isPositive: true }}
          description="from last month"
        />
        <StatCard
          title="Online Now"
          value={formatNumber(data.onlineMembers)}
          icon={<UserCheck className="w-5 h-5 text-green" />}
        />
        <StatCard
          title="Total Messages"
          value={formatNumber(data.totalMessages)}
          icon={<MessageSquare className="w-5 h-5 text-yellow" />}
        />
        <StatCard
          title="Active Channels"
          value={data.activeChannels}
          icon={<Hash className="w-5 h-5 text-fuchsia" />}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Member Growth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blurple" />
              Member Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.memberGrowth}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2f3136" />
                  <XAxis dataKey="date" tick={{ fill: "#949ba4", fontSize: 12 }} />
                  <YAxis tick={{ fill: "#949ba4", fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      background: "#2b2d31",
                      border: "1px solid #3f4147",
                      borderRadius: "8px",
                      color: "#dbdee1",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                    }}
                  />
                  <Area type="monotone" dataKey="total" stroke="var(--color-blurple)" fill="var(--color-blurple)" fillOpacity={0.12} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Channels */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-green" />
              Top Channels
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(!data.topChannels || data.topChannels.length === 0) ? (
              <div className="h-72 flex items-center justify-center">
                <div className="text-center">
                  <Hash className="w-10 h-10 text-text-muted mx-auto mb-3" />
                  <p className="text-sm text-text-muted">No channel data yet.</p>
                  <p className="text-xs text-text-muted mt-1">Messages will appear as the bot tracks activity.</p>
                </div>
              </div>
            ) : (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.topChannels} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#2f3136" />
                    <XAxis type="number" tick={{ fill: "#949ba4", fontSize: 12 }} />
                    <YAxis dataKey="name" type="category" tick={{ fill: "#949ba4", fontSize: 12 }} width={120} />
                    <Tooltip
                      contentStyle={{
                        background: "#2b2d31",
                        border: "1px solid #3f4147",
                        borderRadius: "8px",
                        color: "#dbdee1",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                      }}
                    />
                    <Bar dataKey="messages" fill="#5865F2" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Role Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-fuchsia" />
              Role Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 flex items-center">
              <ResponsiveContainer width="60%" height="100%">
                <RePie>
                  <Pie
                    data={data.roleDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={2}
                    dataKey="count"
                  >
                    {data.roleDistribution.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "var(--color-surface)",
                      border: "1px solid var(--color-border)",
                      borderRadius: "12px",
                      color: "var(--color-text-primary)",
                      boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
                    }}
                  />
                </RePie>
              </ResponsiveContainer>
              <div className="w-[40%] space-y-2">
                {data.roleDistribution.map((role, i) => (
                  <div key={role.name} className="flex items-center gap-2 text-sm">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: COLORS[i % COLORS.length] }}
                    />
                    <span className="text-text-primary truncate">{role.name}</span>
                    <span className="text-text-muted ml-auto tabular-nums">{role.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bot vs Human */}
        <Card>
          <CardHeader>
            <CardTitle>Bot vs Human Ratio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 flex items-center justify-center">
              <div className="text-center">
                <div className="relative w-40 h-40 mx-auto">
                  <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
                    <circle cx="80" cy="80" r="64" fill="none" stroke="var(--color-border)" strokeWidth="24" />
                    <circle
                      cx="80" cy="80" r="64"
                      fill="none"
                      stroke="var(--color-blurple)"
                      strokeWidth="24"
                      strokeDasharray={`${(data.humanCount / data.totalMembers) * 402} 402`}
                      strokeLinecap="round"
                    />
                    <circle cx="80" cy="80" r="52" fill="none" stroke="var(--color-green)" strokeWidth="6" strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold text-text-primary">{data.totalMembers}</span>
                    <span className="text-xs text-text-muted">Total</span>
                  </div>
                </div>
                <div className="flex justify-center gap-6 mt-4">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blurple" />
                    <span className="text-sm text-text-secondary">Humans ({data.humanCount})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-green" />
                    <span className="text-sm text-text-secondary">Bots ({data.botCount})</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Activity Heatmap */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-yellow" />
            Activity Heatmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="inline-grid gap-1" style={{ gridTemplateColumns: `auto repeat(24, 1fr)` }}>
              <div />
              {Array.from({ length: 24 }).map((_, h) => (
                <div key={h} className="text-[10px] text-text-muted text-center w-6">
                  {h}
                </div>
              ))}
              {days.map((day) => (
                <Fragment key={day}>
                  <div className="text-[10px] text-text-muted pr-2 flex items-center justify-end w-10">
                    {day}
                  </div>
                  {Array.from({ length: 24 }).map((_, hour) => {
                    const cell = heatmapData.find((d) => d.day === day && d.hour === hour);
                    const intensity = cell ? Math.min(cell.count / 50, 1) : 0;
                    return (
                      <div
                        key={`${day}-${hour}`}
                        className="w-6 h-6 rounded-sm"
                        style={{
                          backgroundColor: intensity > 0
                            ? `color-mix(in srgb, var(--color-blurple) ${Math.max(10, Math.round(intensity * 100))}%, var(--color-surface-hover))`
                            : "var(--color-surface-hover)",
                        }}
                        title={cell ? `${cell.count} messages` : "No data"}
                      />
                    );
                  })}
                </Fragment>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Members Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle>Most Active Members</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "rank", header: "#", render: (_, i) => <span className="text-text-muted font-mono">{i + 1}</span> },
              { key: "username", header: "Member", sortable: true },
              { key: "messages", header: "Messages", sortable: true, render: (m) => formatNumber(m.messages) },
              { key: "level", header: "Level", sortable: true, render: (m) => `Lv. ${m.level}` },
              { key: "xp", header: "XP", sortable: true, render: (m) => formatNumber(m.xp) },
            ]}
            data={data.topMembers.slice(0, 20)}
            keyField="id"
            pageSize={10}
          />
        </CardContent>
      </Card>
    </div>
  );
}
