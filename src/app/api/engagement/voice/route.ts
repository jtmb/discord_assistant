import { NextResponse } from "next/server";
import { db, voiceSessions, members } from "@/lib/db";
import { eq, sql, desc } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ stats: null, topMembers: [] });

    // Aggregate voice stats
    const row = db.select({
      totalSeconds: sql<number>`COALESCE(SUM(duration), 0)`.as("total_seconds"),
      totalSessions: sql<number>`COUNT(*)`.as("total_sessions"),
      activeChannels: sql<number>`COUNT(DISTINCT channel_id)`.as("active_channels"),
    }).from(voiceSessions)
      .where(eq(voiceSessions.guildId, guildId))
      .get();

    const totalSeconds = row?.totalSeconds ?? 0;
    const totalHours = Math.round(totalSeconds / 3600);
    const totalSessions = row?.totalSessions ?? 0;
    const activeChannels = row?.activeChannels ?? 0;
    const avgSessionMinutes = totalSessions > 0 ? Math.round(totalSeconds / totalSessions / 60) : 0;

    // Peak users: count distinct members in any voice session
    const peakRow = db.select({
      peak: sql<number>`COUNT(DISTINCT member_id)`.as("peak"),
    }).from(voiceSessions)
      .where(eq(voiceSessions.guildId, guildId))
      .get();

    const peak = peakRow?.peak ?? 0;

    // Top voice members
    const topMembers = db.select({
      memberId: voiceSessions.memberId,
      username: members.username,
      avatar: members.avatar,
      totalSeconds: sql<number>`SUM(${voiceSessions.duration})`.as("total_seconds"),
    }).from(voiceSessions)
      .innerJoin(members, eq(voiceSessions.memberId, members.id))
      .where(eq(voiceSessions.guildId, guildId))
      .groupBy(voiceSessions.memberId)
      .orderBy(desc(sql`total_seconds`))
      .limit(10)
      .all();

    return NextResponse.json({
      stats: {
        totalHours,
        activeChannels,
        avgSessionMinutes,
        peakUsers: peak,
      },
      topMembers: topMembers.map((m) => ({
        memberId: m.memberId,
        username: m.username,
        avatar: m.avatar,
        hours: Math.round(m.totalSeconds / 3600),
      })),
    });
  } catch (err) {
    console.error("Voice stats API error:", err);
    return NextResponse.json({ error: "Failed to fetch voice stats" }, { status: 500 });
  }
}
