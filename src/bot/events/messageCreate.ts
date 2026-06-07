import { Client, Message, ChannelType } from "discord.js";
import { db, members, messages } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getBooleanSetting, getNumberSetting, getSetting } from "@/lib/settings";
import { logEvent } from "@/lib/logging";
import { eventBus, SSEEvents } from "@/lib/sse";

export async function handleMessageCreate(client: Client, message: Message) {
  if (!message.guild || message.author.bot) return;

  const guildId = message.guild.id;

  // Save message to database
  try {
    await db.insert(messages).values({
      id: message.id,
      guildId,
      channelId: message.channel.id,
      authorId: message.author.id,
      authorUsername: message.author.username,
      content: message.content || "[no content]",
      createdAt: new Date(message.createdTimestamp),
    }).onConflictDoNothing().run();
  } catch (err) {
    console.error("Failed to insert message:", err);
  }

  // Update member message count & XP
  try {
    const memberKey = message.author.id;
    const existing = await db.select({ id: members.id }).from(members).where(eq(members.id, memberKey)).limit(1);

    const xpGain = Math.floor(Math.random() * 20) + 10;
    if (existing.length > 0) {
      await db.update(members).set({
        messageCount: sql`${members.messageCount} + 1`,
        xp: sql`${members.xp} + ${xpGain}`,
        lastActive: new Date(),
      }).where(eq(members.id, memberKey));
    }
  } catch (err) {
    console.error("Failed to update member:", err);
  }

  // Check if message is a command
  const prefix = await getSetting("commands.prefix") || "!";
  if (message.content.startsWith(prefix)) {
    await handleCommand(client, message, prefix);
  }

  // AI chatbot - respond to @mentions
  const isMentioned = message.mentions.has(client.user!);
  if (isMentioned && (await getBooleanSetting("ai.chatbot.enabled", false))) {
    await handleAIChat(client, message);
  }

  // Emit SSE event
  eventBus.publish(guildId, SSEEvents.MESSAGE_SENT, {
    id: message.id,
    channelId: message.channel.id,
    authorId: message.author.id,
    content: message.content,
  });

  // Log event if enabled
  await logEvent(guildId, "message_sent", {
    messageId: message.id,
    authorId: message.author.id,
    channelId: message.channel.id,
    content: message.content.slice(0, 200),
  });
}

async function handleCommand(client: Client, message: Message, prefix: string) {
  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const commandName = args.shift()?.toLowerCase();

  if (!commandName) return;

  try {
    const { executeCommand } = await import("../commands");
    await executeCommand(client, message, commandName, args);
  } catch {}
}

async function handleAIChat(client: Client, message: Message) {
  // Strip the mention
  const cleanContent = message.content.replace(/<@!?\d+>/g, "").trim();
  if (!cleanContent) return;

  try {
    const { aiChat } = await import("@/lib/ai");
    const response = await aiChat(cleanContent);
    if (response) {
      await message.reply({ content: response.slice(0, 2000) });
    }
  } catch {}
}
