import { NextRequest, NextResponse } from "next/server";
import { db, channels } from "@/lib/db";
import { eq, asc } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ channels: [] });

    const list = await db.select({
      id: channels.id,
      name: channels.name,
      type: channels.type,
    }).from(channels)
      .where(eq(channels.guildId, guildId))
      .orderBy(asc(channels.position))
      .all();

    return NextResponse.json({ channels: list });
  } catch (err) {
    console.error("Channels API error:", err);
    return NextResponse.json({ error: "Failed to fetch channels" }, { status: 500 });
  }
}
