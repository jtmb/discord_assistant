import { NextRequest, NextResponse } from "next/server";
import { db, deletedMessages, editedMessages, messages } from "@/lib/db";
import { eq, sql, like, and } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ messages: [] });

    const path = req.nextUrl.pathname;
    const url = req.nextUrl;

    if (path.endsWith("/deleted")) {
      const list = await db.select().from(deletedMessages).where(eq(deletedMessages.guildId, guildId)).orderBy(sql`deleted_at desc`).limit(100);
      return NextResponse.json({ messages: list });
    }

    if (path.endsWith("/edited")) {
      const list = await db.select().from(editedMessages).where(eq(editedMessages.guildId, guildId)).orderBy(sql`edited_at desc`).limit(100);
      return NextResponse.json({ messages: list });
    }

    if (path.endsWith("/search")) {
      const query = url.searchParams.get("q") || "";
      const channelId = url.searchParams.get("channel") || "";
      let conditions = and(eq(messages.guildId, guildId), sql`deleted_at IS NULL`);
      if (query) {
        conditions = and(conditions, like(messages.content, `%${query}%`)) as any;
      }
      if (channelId) {
        conditions = and(conditions, eq(messages.channelId, channelId)) as any;
      }
      const list = await db.select().from(messages).where(conditions).orderBy(sql`created_at desc`).limit(100);
      return NextResponse.json({ messages: list });
    }

    if (path.endsWith("/media")) {
      const list = await db.select().from(messages)
        .where(and(eq(messages.guildId, guildId), sql`${messages.attachments} != '[]'`))
        .orderBy(sql`created_at desc`).limit(100);
      return NextResponse.json({ messages: list });
    }

    if (path.endsWith("/pinned")) {
      const list = await db.select().from(messages)
        .where(and(eq(messages.guildId, guildId), eq(messages.isPinned, 1)))
        .orderBy(sql`created_at desc`).limit(100);
      return NextResponse.json({ messages: list });
    }

    return NextResponse.json({ messages: [] });
  } catch (err) {
    console.error("Messages API error:", err);
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 });
  }
}
