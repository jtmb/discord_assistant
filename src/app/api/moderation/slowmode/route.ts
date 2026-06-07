import { NextRequest, NextResponse } from "next/server";
import { db, channels } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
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
      slowmode: channels.slowmode,
    }).from(channels)
      .where(eq(channels.guildId, guildId))
      .orderBy(sql`${channels.position} asc`);

    return NextResponse.json({ channels: list });
  } catch (err) {
    console.error("Slowmode API error:", err);
    return NextResponse.json({ error: "Failed to fetch channels" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const body = await req.json();
    const { channelId, slowmode } = body;
    if (!channelId || slowmode === undefined) {
      return NextResponse.json({ error: "channelId and slowmode are required" }, { status: 400 });
    }

    await db.update(channels).set({ slowmode }).where(eq(channels.id, channelId)).run();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Slowmode PATCH error:", err);
    return NextResponse.json({ error: "Failed to update slowmode" }, { status: 500 });
  }
}
