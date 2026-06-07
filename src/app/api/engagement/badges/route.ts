import { NextResponse } from "next/server";
import { db, badges, memberBadges } from "@/lib/db";
import { eq, sql, desc } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ badges: [] });

    // Get all badges with earned counts
    const list = await db.select({
      id: badges.id,
      name: badges.name,
      description: badges.description,
      icon: badges.icon,
      color: badges.color,
      earnedCount: sql<number>`COUNT(${memberBadges.memberId})`.as("earned_count"),
    }).from(badges)
      .leftJoin(memberBadges, eq(badges.id, memberBadges.badgeId))
      .where(eq(badges.guildId, guildId))
      .groupBy(badges.id)
      .orderBy(desc(sql`earned_count`))
      .all();

    return NextResponse.json({ badges: list });
  } catch (err) {
    console.error("Badges API error:", err);
    return NextResponse.json({ error: "Failed to fetch badges" }, { status: 500 });
  }
}
