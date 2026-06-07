import { NextRequest, NextResponse } from "next/server";
import { db, infractions } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getSetting } from "@/lib/settings";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ infractions: [] });

    const list = await db.select().from(infractions).where(eq(infractions.guildId, guildId)).orderBy(sql`created_at desc`).limit(100);
    return NextResponse.json({ infractions: list });
  } catch (err) {
    console.error("Moderation API error:", err);
    return NextResponse.json({ error: "Failed to fetch infractions" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const body = await req.json();
    const { memberId, type, reason, duration } = body;

    const result = await db.insert(infractions).values({
      guildId,
      memberId,
      memberUsername: memberId,
      moderatorId: session.user?.id || "unknown",
      moderatorUsername: session.user?.name || "unknown",
      type,
      reason: reason || "",
      duration: duration ? parseInt(duration) * 60 : null,
      active: true,
    });

    const infraction = result.changes > 0 ? { id: Number(result.lastInsertRowid), guildId, memberId, type, reason: reason || "", active: true } : null;
    if (!infraction) return NextResponse.json({ error: "Insert failed" }, { status: 500 });
  } catch (err) {
    console.error("Create infraction error:", err);
    return NextResponse.json({ error: "Failed to create infraction" }, { status: 500 });
  }
}
