import { NextRequest, NextResponse } from "next/server";
import { db, teams, teamMembers } from "@/lib/db";
import { eq, sql, desc } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ teams: [] });

    const list = await db.select({
      id: teams.id,
      name: teams.name,
      description: teams.description,
      icon: teams.icon,
      color: teams.color,
      ownerId: teams.ownerId,
      createdAt: teams.createdAt,
      memberCount: sql<number>`COUNT(${teamMembers.memberId})`.as("member_count"),
    }).from(teams)
      .leftJoin(teamMembers, eq(teams.id, teamMembers.teamId))
      .where(eq(teams.guildId, guildId))
      .groupBy(teams.id)
      .orderBy(desc(sql`member_count`))
      .all();

    return NextResponse.json({ teams: list });
  } catch (err) {
    console.error("Teams API error:", err);
    return NextResponse.json({ error: "Failed to fetch teams" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const body = await req.json();
    const { name, description, icon, color, ownerId } = body;
    if (!name || !ownerId) return NextResponse.json({ error: "Name and ownerId are required" }, { status: 400 });

    const result = await db.insert(teams).values({
      guildId,
      name,
      description: description || "",
      icon: icon || "👥",
      color: color || "#5865F2",
      ownerId,
    }).returning().get();

    return NextResponse.json({ team: result }, { status: 201 });
  } catch (err) {
    console.error("Teams POST error:", err);
    return NextResponse.json({ error: "Failed to create team" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

    await db.delete(teamMembers).where(eq(teamMembers.teamId, parseInt(id))).run();
    await db.delete(teams).where(eq(teams.id, parseInt(id))).run();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Teams DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete team" }, { status: 500 });
  }
}
