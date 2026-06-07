import { NextResponse } from "next/server";
import { db, members, streakHistory } from "@/lib/db";
import { eq, desc, sql } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ streaks: [] });

    // Get top streaks from members table
    const topStreaks = await db.select({
      id: members.id,
      username: members.username,
      avatar: members.avatar,
      streakDays: members.streakDays,
      messageCount: members.messageCount,
    }).from(members)
      .where(eq(members.guildId, guildId))
      .orderBy(desc(members.streakDays))
      .limit(20)
      .all();

    return NextResponse.json({
      streaks: topStreaks
        .filter((m) => (m.streakDays ?? 0) > 0)
        .map((m) => ({
          id: m.id,
          username: m.username,
          avatar: m.avatar,
          streak: m.streakDays ?? 0,
          messageCount: m.messageCount ?? 0,
        })),
    });
  } catch (err) {
    console.error("Streaks API error:", err);
    return NextResponse.json({ error: "Failed to fetch streaks" }, { status: 500 });
  }
}
