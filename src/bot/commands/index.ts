import { Client, Message } from "discord.js";
import { getSetting } from "@/lib/settings";
import { db, customCommands } from "@/lib/db";
import { eq } from "drizzle-orm";

const commands = new Map<string, (client: Client, message: Message, args: string[]) => Promise<void>>();

export async function loadCommands() {
  // Load custom commands from DB
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return;

    const customCmds = await db.select().from(customCommands).where(eq(customCommands.guildId, guildId));

    for (const cmd of customCmds) {
      commands.set(cmd.trigger.toLowerCase(), async (_client, message, _args) => {
        const response = cmd.response
          .replace(/{user}/g, `<@${message.author.id}>`)
          .replace(/{server}/g, message.guild?.name || "")
          .replace(/{channel}/g, `<#${message.channel.id}>`)
          .replace(/{memberCount}/g, (message.guild?.memberCount || 0).toString());
        await message.reply(response);
      });
    }
  } catch {}

  // Register built-in commands
  commands.set("ping", async (_client, message) => {
    await message.reply(`Pong! 🏓 Latency: ${_client.ws.ping}ms`);
  });

  commands.set("help", async (_client, message) => {
    const prefix = await getSetting("commands.prefix") || "!";
    const helpText = `
**Available Commands:**
\`${prefix}ping\` - Check bot latency
\`${prefix}help\` - Show this help menu
\`${prefix}rank\` - Check your XP rank
\`${prefix}leaderboard\` - View XP leaderboard
\`${prefix}daily\` - Claim daily coins
\`${prefix}balance\` - Check your coin balance
\`${prefix}trivia\` - Start a trivia game
\`${prefix}birthday\` - Set your birthday

*Custom commands may also be available!*
    `.trim();
    await message.reply(helpText);
  });
}

export async function executeCommand(
  client: Client,
  message: Message,
  commandName: string,
  args: string[],
) {
  const handler = commands.get(commandName);
  if (handler) {
    await handler(client, message, args);
  }
}
