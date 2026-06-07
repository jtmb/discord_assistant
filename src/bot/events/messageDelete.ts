import { Client, Message, PartialMessage } from "discord.js";
import { db, deletedMessages } from "@/lib/db";
import { logEvent } from "@/lib/logging";
import { eventBus, SSEEvents } from "@/lib/sse";

export async function handleMessageDelete(client: Client, message: Message | PartialMessage) {
  if (!message.guild) return;

  const guildId = message.guild.id;

  try {
    await db.insert(deletedMessages).values({
      id: message.id,
      guildId,
      channelId: message.channel.id,
      channelName: (message.channel as any)?.name || "unknown",
      authorId: message.author?.id || "unknown",
      authorUsername: message.author?.username || "unknown",
      content: message.content || "[unknown content]",
      createdAt: message.createdAt?.toISOString() || new Date().toISOString(),
      deletedAt: new Date().toISOString(),
    }).onConflictDoNothing().run();
  } catch {}

  eventBus.publish(guildId, SSEEvents.MESSAGE_DELETED, {
    id: message.id,
    channelId: message.channel.id,
    authorId: message.author?.id,
  });

  await logEvent(guildId, "message_deleted", {
    messageId: message.id,
    authorId: message.author?.id || "unknown",
    channelId: message.channel.id,
  });
}
