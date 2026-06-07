import { NextRequest, NextResponse } from "next/server";
import { db, customCommands } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { eq, desc } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ commands: [] });

    const list = await db.select().from(customCommands)
      .where(eq(customCommands.guildId, guildId))
      .orderBy(desc(customCommands.createdAt));

    return NextResponse.json({ commands: list });
  } catch (err) {
    console.error("Commands API error:", err);
    return NextResponse.json({ error: "Failed to fetch commands" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const body = await req.json();
    const { trigger, response, embedEnabled, embedTitle, embedColor, cooldown, enabled } = body;

    if (!trigger || !response) {
      return NextResponse.json({ error: "trigger and response are required" }, { status: 400 });
    }

    const result = await db.insert(customCommands).values({
      guildId,
      trigger,
      response,
      cooldown: cooldown ?? 5,
      embedEnabled: embedEnabled ?? false,
      embedTitle: embedTitle ?? "",
      embedColor: embedColor ?? "#5865F2",
      enabled: enabled ?? true,
    }).returning();

    return NextResponse.json({ command: result[0] });
  } catch (err) {
    console.error("Commands POST error:", err);
    return NextResponse.json({ error: "Failed to create command" }, { status: 500 });
  }
}
