import { Client } from "discord.js";
import { db, scheduledMessages } from "@/lib/db";
import { eq, sql, and } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export async function checkScheduled(client: Client, guildId: string) {
  try {
    const now = new Date();
    const guild = await client.guilds.fetch(guildId);

    const due = await db.select().from(scheduledMessages).where(
      sql`${scheduledMessages.guildId} = ${guildId} AND ${scheduledMessages.nextRun} <= ${now.toISOString()}`
    );

    for (const scheduled of due) {
      const channel = await guild.channels.fetch(scheduled.channelId).catch(() => null);
      if (channel?.isTextBased()) {
        await channel.send(scheduled.content);
      }

      // Calculate next run based on schedule
      const nextRun = new Date(now.getTime() + 86400000); // Default: next day
      await db.update(scheduledMessages).set({
        nextRun: nextRun.toISOString(),
      }).where(eq(scheduledMessages.id, scheduled.id));
    }
  } catch {}
}
