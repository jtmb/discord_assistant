import { Client, GuildMember } from "discord.js";
import { db, members } from "@/lib/db";
import { eq } from "drizzle-orm";
import { logEvent } from "@/lib/logging";
import { eventBus, SSEEvents } from "@/lib/sse";

export async function handleMemberJoin(client: Client, member: GuildMember) {
  const guildId = member.guild.id;

  // Insert into DB
  try {
    await db.insert(members).values({
      id: member.id,
      guildId,
      username: member.user.username,
      avatar: member.user.avatar,
      discriminator: member.user.discriminator,
      nickname: member.nickname,
      isBot: member.user.bot ? 1 : 0,
      joinedAt: member.joinedAt?.toISOString() || new Date().toISOString(),
      lastActive: new Date().toISOString(),
      xp: 0,
      level: 1,
      messageCount: 0,
    }).onConflictDoUpdate({
      target: members.id,
      set: {
        nickname: member.nickname,
        avatar: member.user.avatar,
        username: member.user.username,
      },
    }).run();
  } catch {}

  eventBus.publish(guildId, SSEEvents.MEMBER_JOINED, {
    id: member.id,
    username: member.user.username,
  });

  await logEvent(guildId, "member_joined", {
    memberId: member.id,
    username: member.user.username,
  });
}
