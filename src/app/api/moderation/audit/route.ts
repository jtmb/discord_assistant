import { NextRequest, NextResponse } from "next/server";
import { db, auditLogCache } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ entries: [] });

    const list = await db.select().from(auditLogCache)
      .where(eq(auditLogCache.guildId, guildId))
      .orderBy(sql`created_at desc`)
      .limit(100);

    return NextResponse.json({ entries: list });
  } catch (err) {
    console.error("Audit log API error:", err);
    return NextResponse.json({ error: "Failed to fetch audit log" }, { status: 500 });
  }
}
