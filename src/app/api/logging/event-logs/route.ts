import { NextRequest, NextResponse } from "next/server";
import { db, eventLogs } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ logs: [] });

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const limit = Math.min(parseInt(searchParams.get("limit") || "100"), 500);

    let query = db.select().from(eventLogs).where(eq(eventLogs.guildId, guildId)).orderBy(sql`created_at desc`).limit(limit);

    if (type) {
      query = db.select().from(eventLogs).where(sql`${eventLogs.guildId} = ${guildId} AND ${eventLogs.type} = ${type}`).orderBy(sql`created_at desc`).limit(limit);
    }

    const logs = await query;
    return NextResponse.json({ logs });
  } catch (err) {
    console.error("Logging API error:", err);
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}
