import { Client, Message, PartialMessage } from "discord.js";
import { db, editedMessages } from "@/lib/db";
import { logEvent } from "@/lib/logging";
import { eventBus, SSEEvents } from "@/lib/sse";

export async function handleMessageUpdate(client: Client, oldMessage: Message | PartialMessage, newMessage: Message | PartialMessage) {
  if (!newMessage.guild) return;

  const guildId = newMessage.guild.id;

  try {
    await db.insert(editedMessages).values({
      id: crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
      messageId: newMessage.id,
      guildId,
      channelId: newMessage.channel.id,
      channelName: (newMessage.channel as any)?.name || "unknown",
      authorId: newMessage.author?.id || "unknown",
      authorUsername: newMessage.author?.username || "unknown",
      oldContent: oldMessage.content || "[unknown]",
      newContent: newMessage.content || "[unknown]",
      editedAt: new Date().toISOString(),
    }).onConflictDoNothing().run();
  } catch {}

  eventBus.publish(guildId, SSEEvents.MESSAGE_EDITED, {
    id: newMessage.id,
    channelId: newMessage.channel.id,
    authorId: newMessage.author?.id,
    oldContent: oldMessage.content?.slice(0, 100),
    newContent: newMessage.content?.slice(0, 100),
  });

  await logEvent(guildId, "message_edited", {
    messageId: newMessage.id,
    authorId: newMessage.author?.id || "unknown",
    channelId: newMessage.channel.id,
    old: oldMessage.content?.slice(0, 100),
    new: newMessage.content?.slice(0, 100),
  });
}
