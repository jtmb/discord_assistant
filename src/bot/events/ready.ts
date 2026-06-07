import { Client, ActivityType } from "discord.js";
import { getSetting } from "@/lib/settings";
import { syncGuildToDatabase } from "../services/guildSync";
import { syncMessageHistory } from "../services/messageSync";
import { clearSyncState } from "@/lib/syncStatus";

export async function handleReady(client: Client) {
  console.log(`[Bot] Logged in as ${client.user?.tag}`);

  // Set bot status
  const status = await getSetting("bot.status") || "online";
  const activityType = await getSetting("bot.activity_type") || "watching";
  const activityText = await getSetting("bot.activity_text") || "your server";

  const activityMap: Record<string, ActivityType> = {
    playing: ActivityType.Playing,
    watching: ActivityType.Watching,
    listening: ActivityType.Listening,
    competing: ActivityType.Competing,
  };

  client.user?.setPresence({
    status: status as "online" | "idle" | "dnd" | "invisible",
    activities: [{
      name: activityText,
      type: activityMap[activityType] || ActivityType.Watching,
    }],
  });

  // Sync guild data to database
  const guildId = await getSetting("discord.guild_id");
  if (guildId) {
    try {
      const guild = await client.guilds.fetch(guildId);
      console.log(`[Bot] Connected to guild: ${guild.name}`);

      // Emit SSE event
      const { eventBus } = await import("@/lib/sse");
      eventBus.publish(guildId, "bot_ready", { guild: guild.name });

      // Initial sync of members, roles, and channels
      const syncResult = await syncGuildToDatabase(guild);
      console.log(`[Bot] Initial sync complete: ${syncResult.members} members, ${syncResult.roles} roles, ${syncResult.channels} channels`);

      // Sync historical messages
      try {
        const msgResult = await syncMessageHistory(guild);
        console.log(`[Bot] Message history sync: ${msgResult.totalMessages} messages from ${msgResult.channels} channels`);
      } catch (err) {
        console.error("[Bot] Failed to sync message history:", err);
        clearSyncState();
      }

      // Start background tasks
      startPeriodicTasks(client, guildId);
    } catch (err) {
      console.error("[Bot] Failed to fetch guild:", err);
    }
  }
}

function startPeriodicTasks(client: Client, guildId: string) {
  // XP decay check every hour
  setInterval(async () => {
    try {
      const { checkStreaks } = await import("../services/streaks");
      await checkStreaks(client, guildId);
    } catch {}
  }, 3600000);

  // Birthday check every hour
  setInterval(async () => {
    try {
      const { checkBirthdays } = await import("../services/birthdays");
      await checkBirthdays(client, guildId);
    } catch {}
  }, 3600000);

  // Scheduled messages check every minute
  setInterval(async () => {
    try {
      const { checkScheduled } = await import("../services/scheduled");
      await checkScheduled(client, guildId);
    } catch {}
  }, 60000);
}
