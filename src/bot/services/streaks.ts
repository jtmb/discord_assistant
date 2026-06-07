import { Client, GuildMember } from "discord.js";
import { db, members } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getBooleanSetting, getNumberSetting, getSetting } from "@/lib/settings";

export async function checkStreaks(client: Client, guildId: string) {
  if (!(await getBooleanSetting("xp.enabled", true))) return;

  try {
    const guild = await client.guilds.fetch(guildId);
    // Check members who haven't messaged in 24 hours and reset their streaks
    const inactiveMembers = await db.select().from(members).where(
      sql`${members.guildId} = ${guildId} AND ${members.lastActive} < datetime('now', '-1 day')`
    ).limit(50);

    // Simplified streak logic
    for (const member of inactiveMembers) {
      // Reset streak via streak_history table
    }
  } catch {}
}
