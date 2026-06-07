import { NextResponse } from "next/server";
import { db, polls, giveaways } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { eq, sql } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ games: [] });

    const [pollCount, giveawayCount] = await Promise.all([
      db.select({ count: sql<number>`count(*)` }).from(polls).where(eq(polls.guildId, guildId)),
      db.select({ count: sql<number>`count(*)` }).from(giveaways).where(eq(giveaways.guildId, guildId)),
    ]);

    return NextResponse.json({
      games: [
        { name: "Trivia", desc: "AI-powered trivia games with categories and difficulty levels", players: 0, enabled: false },
        { name: "Economy", desc: "Virtual economy with currency, shop, and transactions", players: 0, enabled: false },
        { name: "Polls", desc: "Create polls for the community", players: pollCount[0]?.count ?? 0, enabled: true },
        { name: "Giveaways", desc: "Run giveaways with automatic winner selection", players: giveawayCount[0]?.count ?? 0, enabled: true },
      ],
    });
  } catch (err) {
    console.error("Games API error:", err);
    return NextResponse.json({ error: "Failed to fetch games" }, { status: 500 });
  }
}
