import { Client, GuildMember, PartialGuildMember } from "discord.js";
import { db, members } from "@/lib/db";
import { eq } from "drizzle-orm";
import { logEvent } from "@/lib/logging";
import { eventBus, SSEEvents } from "@/lib/sse";

export async function handleMemberLeave(client: Client, member: GuildMember | PartialGuildMember) {
  const guildId = member.guild.id;

  // Soft-delete or mark as left
  try {
    await db.delete(members).where(eq(members.id, member.id));
  } catch {}

  eventBus.publish(guildId, SSEEvents.MEMBER_LEFT, {
    id: member.id,
    username: member.user?.username || "Unknown",
  });

  await logEvent(guildId, "member_left", {
    memberId: member.id,
    username: member.user?.username || "Unknown",
  });
}
