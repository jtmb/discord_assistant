import { NextRequest, NextResponse } from "next/server";
import { db, automodRules } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ rules: [] });

    const list = await db.select().from(automodRules)
      .where(eq(automodRules.guildId, guildId))
      .orderBy(sql`created_at desc`);

    return NextResponse.json({ rules: list });
  } catch (err) {
    console.error("Automod API error:", err);
    return NextResponse.json({ error: "Failed to fetch automod rules" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const body = await req.json();
    const { name, type, config, action } = body;
    if (!name || !type) {
      return NextResponse.json({ error: "Name and type are required" }, { status: 400 });
    }

    const result = await db.insert(automodRules).values({
      guildId,
      name,
      type: type || "keyword",
      config: JSON.stringify(config || {}),
      action: action || "warn",
      enabled: 1,
    }).returning().get();

    return NextResponse.json({ rule: result }, { status: 201 });
  } catch (err) {
    console.error("Automod POST error:", err);
    return NextResponse.json({ error: "Failed to create automod rule" }, { status: 500 });
  }
}
