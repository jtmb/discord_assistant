import { NextRequest, NextResponse } from "next/server";
import { db, messages, channels } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { eq, sql, and } from "drizzle-orm";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/ai/fetch-messages — fetch recent messages for AI processing
export async function POST(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ messages: [] });

    const { channelId, limit = 50, before } = await req.json().catch(() => ({}));

    let conditions = and(
      eq(messages.guildId, guildId),
      sql`${messages.content} != ''`,
      sql`${messages.deletedAt} IS NULL`
    );

    if (channelId) {
      conditions = and(conditions, eq(messages.channelId, channelId)) as any;
    }

    const list = await db
      .select({
        id: messages.id,
        channelId: messages.channelId,
        authorId: messages.authorId,
        authorUsername: messages.authorUsername,
        content: messages.content,
        createdAt: messages.createdAt,
        sentiment: messages.sentiment,
        toxicity: messages.toxicity,
        toxicityFlagged: messages.toxicityFlagged,
      })
      .from(messages)
      .where(conditions)
      .orderBy(sql`${messages.createdAt} DESC`)
      .limit(Math.min(limit, 200));

    // Get channel names for context
    const channelIds = [...new Set(list.map((m) => m.channelId))];
    const channelMap = new Map<string, string>();
    if (channelIds.length > 0) {
      const chans = await db
        .select({ id: channels.id, name: channels.name })
        .from(channels)
        .where(and(eq(channels.guildId, guildId), sql`${channels.id} IN (${channelIds.map(() => sql.placeholder("")).join(",")})`));
      // simplified: just fetch all channels
      const allChans = await db
        .select({ id: channels.id, name: channels.name })
        .from(channels)
        .where(eq(channels.guildId, guildId));
      for (const c of allChans) channelMap.set(c.id, c.name);
    }

    const enriched = list.map((m) => ({
      ...m,
      channelName: channelMap.get(m.channelId) || m.channelId,
      createdAt: m.createdAt ? new Date(m.createdAt).toISOString() : null,
    }));

    return NextResponse.json({ messages: enriched });
  } catch (err) {
    console.error("AI fetch-messages error:", err);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}
