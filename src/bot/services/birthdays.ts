import { Client } from "discord.js";
import { db, birthdays, members } from "@/lib/db";
import { eq, sql, and } from "drizzle-orm";
import { getBooleanSetting, getSetting } from "@/lib/settings";

export async function checkBirthdays(client: Client, guildId: string) {
  if (!(await getBooleanSetting("personalization.birthdays", true))) return;

  try {
    const today = new Date().toISOString().slice(5, 10); // MM-DD format
    const guild = await client.guilds.fetch(guildId);

    const todaysBirthdays = await db.select().from(birthdays).where(
      sql`${birthdays.guildId} = ${guildId} AND ${birthdays.date} LIKE ${`%${today}`}`
    );

    for (const bday of todaysBirthdays) {
      const member = await guild.members.fetch(bday.memberId).catch(() => null);
      if (member) {
        const channelId = await getSetting("personalization.birthday_channel");
        if (channelId) {
          const channel = await guild.channels.fetch(channelId).catch(() => null);
          if (channel?.isTextBased()) {
            await channel.send(`🎂 Happy birthday, ${member}! Enjoy your special day! 🎉`);
          }
        }
      }
    }
  } catch {}
}
