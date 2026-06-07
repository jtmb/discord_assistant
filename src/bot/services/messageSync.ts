import { Guild, TextChannel, Message, Collection } from "discord.js";
import { db, messages, members } from "@/lib/db";
import { eventBus } from "@/lib/sse";
import { updateSyncState } from "@/lib/syncStatus";
import { sql } from "drizzle-orm";

const BATCH_SIZE = 100; // Discord API max per request
const MAX_PER_CHANNEL = 5000; // Safety limit

/**
 * Sync historical messages from all text channels to the database.
 * Fetches messages in reverse chronological order, paginating via `before`.
 * Runs after guild sync on bot ready.
 */
export async function syncMessageHistory(guild: Guild): Promise<{
  channels: number;
  totalMessages: number;
}> {
  console.log(`[MessageSync] Starting message history sync for guild: ${guild.name} (${guild.id})`);

  const textChannels = guild.channels.cache.filter(
    (c) => c.isTextBased() && !c.isThread()
  );
  console.log(`[MessageSync] Found ${textChannels.size} text channels`);

  // Initialize sync status for the dashboard
  updateSyncState({
    syncing: true,
    startedAt: new Date().toISOString(),
    phase: "messages",
    message: `Starting message sync across ${textChannels.size} channels...`,
    progress: 0,
    channelsDone: 0,
    channelsTotal: textChannels.size,
    messagesIndexed: 0,
  });

  let totalMessages = 0;
  let channelCount = 0;

  for (const [, channel] of textChannels) {
    if (!(channel instanceof TextChannel) && !channel.isTextBased()) continue;

    const channelName = channel.name;
    console.log(`[MessageSync] Indexing #${channelName}...`);
    eventBus.publish(guild.id, "sync_progress", {
      phase: "messages",
      message: `Indexing #${channelName}...`,
      progress: Math.round((channelCount / textChannels.size) * 100),
    });
    updateSyncState({
      message: `Indexing #${channelName}...`,
      progress: Math.round((channelCount / textChannels.size) * 100),
      channelsDone: channelCount,
    });

    let lastId: string | undefined;
    let channelMessages = 0;
    let pageNum = 0;

    try {
      while (channelMessages < MAX_PER_CHANNEL) {
        pageNum++;
        const fetchOptions: { limit: number; before?: string } = {
          limit: BATCH_SIZE,
        };
        if (lastId) fetchOptions.before = lastId;

        const batch: Collection<string, Message> = await (channel as any).messages.fetch(
          fetchOptions
        );

        if (batch.size === 0) break;

        const values = batch.map((msg: Message) => ({
          id: msg.id,
          guildId: guild.id,
          channelId: channel.id,
          authorId: msg.author.id,
          authorUsername: msg.author.username,
          content: msg.content || "[no content]",
          createdAt: new Date(msg.createdTimestamp),
          isPinned: msg.pinned ? 1 : 0,
        }));

        // Insert batch — skip duplicates via onConflictDoNothing
        try {
          await db.insert(messages).values(values).onConflictDoNothing().run();
          channelMessages += values.length;
          totalMessages += values.length;
        } catch (err) {
          console.error(
            `[MessageSync] Error inserting batch for #${channelName}:`,
            err
          );
        }

        // Get the ID of the oldest message for next page
        lastId = batch.last()?.id;
        console.log(
          `[MessageSync]   #${channelName} page ${pageNum}: +${values.length} messages (total: ${channelMessages})`
        );

        if (batch.size < BATCH_SIZE) break; // Reached end of channel
      }
    } catch (err: any) {
      // Missing permissions or other Discord API errors
      if (err.code === 50001) {
        console.log(`[MessageSync]   #${channelName}: No access (Missing Access)`);
      } else if (err.code === 50013) {
        console.log(`[MessageSync]   #${channelName}: No permissions`);
      } else {
        console.error(
          `[MessageSync] Error fetching messages for #${channelName}:`,
          err.message || err
        );
      }
    }

    if (channelMessages > 0) channelCount++;
    console.log(
      `[MessageSync] Finished #${channelName}: ${channelMessages} messages indexed`
    );
    updateSyncState({
      channelsDone: channelCount,
      messagesIndexed: totalMessages,
      message: `Finished #${channelName}: ${channelMessages} messages`,
    });
  }

  console.log(
    `[MessageSync] Complete: ${totalMessages} messages across ${channelCount} channels`
  );
  eventBus.publish(guild.id, "sync_progress", {
    phase: "messages",
    message: `Indexed ${totalMessages} messages across ${channelCount} channels`,
    progress: 100,
  });

  // Update member messageCount from indexed messages
  if (totalMessages > 0) {
    console.log("[MessageSync] Updating member message counts...");
    try {
      const result = await db.run(sql`
        UPDATE members 
        SET message_count = (
          SELECT COUNT(*) FROM messages 
          WHERE messages.author_id = members.id AND messages.guild_id = ${guild.id}
        )
        WHERE members.guild_id = ${guild.id}
      `);
      console.log(`[MessageSync] Member message counts updated (${result.changes} members)`);
    } catch (err) {
      console.error("[MessageSync] Failed to update member message counts:", err);
    }
  }

  updateSyncState({
    syncing: false,
    phase: "",
    message: `Complete: ${totalMessages} messages across ${channelCount} channels`,
    progress: 100,
    channelsDone: channelCount,
    messagesIndexed: totalMessages,
  });

  // Clear sync status after a short delay so the UI can see 100%
  setTimeout(() => {
    const { clearSyncState } = require("@/lib/syncStatus");
    clearSyncState();
  }, 5000);

  return { channels: channelCount, totalMessages };
}
