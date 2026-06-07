import { NextResponse } from "next/server";
import { db, members } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { desc } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ leaderboard: [] });

    const list = await db.select({
      id: members.id,
      username: members.username,
      avatar: members.avatar,
      xp: members.xp,
      level: members.level,
      messageCount: members.messageCount,
    }).from(members)
      .orderBy(desc(members.xp))
      .limit(100);

    const leaderboard = list.map((m, i) => ({
      rank: i + 1,
      ...m,
    }));

    return NextResponse.json({ leaderboard });
  } catch (err) {
    console.error("Leaderboard API error:", err);
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}
