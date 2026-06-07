import { NextRequest, NextResponse } from "next/server";
import { db, appeals } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ appeals: [] });

    const status = req.nextUrl.searchParams.get("status") || "pending";

    const list = await db.select().from(appeals)
      .where(eq(appeals.guildId, guildId))
      .orderBy(sql`created_at desc`)
      .limit(100);

    const filtered = status === "all" ? list : list.filter((a) => a.status === status);

    return NextResponse.json({ appeals: filtered });
  } catch (err) {
    console.error("Appeals API error:", err);
    return NextResponse.json({ error: "Failed to fetch appeals" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ error: "No guild configured" }, { status: 400 });

    const body = await req.json();
    const { id, status, moderatorNotes } = body;
    if (!id || !status) {
      return NextResponse.json({ error: "id and status are required" }, { status: 400 });
    }

    await db.update(appeals).set({
      status,
      moderatorNotes: moderatorNotes || "",
      resolvedAt: new Date(),
    } as any).where(eq(appeals.id, id)).run();

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Appeals PATCH error:", err);
    return NextResponse.json({ error: "Failed to update appeal" }, { status: 500 });
  }
}
