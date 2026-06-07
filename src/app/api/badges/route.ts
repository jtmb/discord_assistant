import { NextRequest, NextResponse } from "next/server";
import { db, badges, memberBadges } from "@/lib/db";
import { eq, sql, desc } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ badges: [] });

    const list = await db.select({
      id: badges.id,
      name: badges.name,
      description: badges.description,
      icon: badges.icon,
      color: badges.color,
      requirementType: badges.requirementType,
      requirementValue: badges.requirementValue,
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

export async function POST(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const body = await req.json();
    const { name, description, icon, color } = body;
    if (!name) return NextResponse.json({ error: "Name is required" }, { status: 400 });

    const result = await db.insert(badges).values({
      guildId,
      name,
      description: description || "",
      icon: icon || "🏅",
      color: color || "#5865F2",
      requirementType: "manual",
      requirementValue: 0,
    }).returning().get();

    return NextResponse.json({ badge: result }, { status: 201 });
  } catch (err) {
    console.error("Badges POST error:", err);
    return NextResponse.json({ error: "Failed to create badge" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

    await db.delete(memberBadges).where(eq(memberBadges.badgeId, parseInt(id))).run();
    await db.delete(badges).where(eq(badges.id, parseInt(id))).run();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Badges DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete badge" }, { status: 500 });
  }
}
