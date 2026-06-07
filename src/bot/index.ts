/**
 * Discord Bot - Separate process that shares the SQLite DB
 * Entry point for the Discord.js bot
 */
import { Client, GatewayIntentBits, Partials } from "discord.js";
import { db } from "@/lib/db";
import { preloadSettings, getSetting, getBooleanSetting } from "@/lib/settings";
import { preloadCredentials } from "@/lib/credentials";
import { eventBus } from "@/lib/sse";
import { logEvent } from "@/lib/logging";
import { handleReady } from "./events/ready";
import { handleMessageCreate } from "./events/messageCreate";
import { handleMessageDelete } from "./events/messageDelete";
import { handleMessageUpdate } from "./events/messageUpdate";
import { handleMemberJoin } from "./events/memberJoin";
import { handleMemberLeave } from "./events/memberLeave";
import { handleVoiceStateUpdate } from "./events/voiceStateUpdate";
import { loadCommands } from "./commands";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessageReactions,
  ],
  partials: [Partials.Message, Partials.Channel, Partials.Reaction],
});

// Register event handlers
client.on("ready", () => handleReady(client));
client.on("messageCreate", (msg) => handleMessageCreate(client, msg));
client.on("messageDelete", (msg) => handleMessageDelete(client, msg));
client.on("messageUpdate", (oldMsg, newMsg) => handleMessageUpdate(client, oldMsg, newMsg));
client.on("guildMemberAdd", (member) => handleMemberJoin(client, member));
client.on("guildMemberRemove", (member) => handleMemberLeave(client, member));
client.on("voiceStateUpdate", (oldState, newState) => handleVoiceStateUpdate(client, oldState, newState));

async function start() {
  console.log("[Bot] Starting up...");

  // Preload settings into cache
  try {
    await preloadSettings();
    console.log("[Bot] Settings loaded");
  } catch (err) {
    console.error("[Bot] Failed to load settings:", err);
  }

  // Preload encrypted credentials from DB into memory
  try {
    await preloadCredentials();
    console.log("[Bot] Credentials loaded");
  } catch (err) {
    console.error("[Bot] Failed to load credentials:", err);
  }

  const token = await getSetting("discord.bot_token");
  if (!token) {
    console.error("[Bot] No bot token configured. Set discord.bot_token in settings.");
    process.exit(1);
  }

  // Load custom commands
  try {
    await loadCommands();
    console.log("[Bot] Commands loaded");
  } catch (err) {
    console.error("[Bot] Failed to load commands:", err);
  }

  try {
    await client.login(token);
    console.log("[Bot] Logging in...");
  } catch (err) {
    console.error("[Bot] Failed to login:", err);
    process.exit(1);
  }
}

process.on("SIGTERM", () => {
  console.log("[Bot] SIGTERM received, shutting down...");
  client.destroy();
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("[Bot] SIGINT received, shutting down...");
  client.destroy();
  process.exit(0);
});

start();
