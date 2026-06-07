import { NextRequest, NextResponse } from "next/server";
import { db, quotes } from "@/lib/db";
import { eq, desc } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ quotes: [] });

    const list = await db.select().from(quotes)
      .where(eq(quotes.guildId, guildId))
      .orderBy(desc(quotes.createdAt))
      .limit(100)
      .all();

    return NextResponse.json({ quotes: list });
  } catch (err) {
    console.error("Quotes API error:", err);
    return NextResponse.json({ error: "Failed to fetch quotes" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id is required" }, { status: 400 });

    await db.delete(quotes).where(eq(quotes.id, parseInt(id))).run();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Quotes DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete quote" }, { status: 500 });
  }
}
