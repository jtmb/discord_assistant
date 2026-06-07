import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";
import { settings, type settings as settingsTable } from "./schema";

const DB_PATH = process.env.DATABASE_PATH || "./data/discord-assistant.db";

const sqlite = new Database(DB_PATH);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

const db = drizzle(sqlite, { schema });

const defaultSettings: Record<string, string> = {
  // General
  "general.server_name": "My Discord Server",
  "general.language": "en",
  "general.timezone": "UTC",

  // Discord
  "discord.guild_id": "",
  "discord.command_prefix": "!",
  "discord.bot_presence": "online",

  // AI Provider
  "ai.provider": "lmstudio", // openai, lmstudio, custom
  "ai.endpoint": "http://localhost:1234/v1",
  "ai.api_key": "",
  "ai.model": "local-model",
  "ai.temperature": "0.7",
  "ai.max_tokens": "1024",
  "ai.system_prompt": "You are a helpful Discord server assistant. Keep responses concise and friendly.",

  // Feature Toggles — ALL enabled by default
  "features.analytics": "true",
  "features.member_management": "true",
  "features.moderation": "true",
  "features.message_tracking": "true",
  "features.server_config": "true",
  "features.automation": "true",
  "features.engagement": "true",
  "features.logging": "true",
  "features.games": "true",
  "features.ai_assistant": "true",
  "features.personalization": "true",

  // AI Feature Toggles
  "ai.server_qa": "true",
  "ai.summarizer": "true",
  "ai.moderation_assistant": "true",
  "ai.welcome_messages": "true",
  "ai.quote_of_day": "true",
  "ai.role_recommendation": "true",
  "ai.chatbot_persona": "true",
  "ai.blog_generator": "true",
  "ai.event_description": "true",
  "ai.prompt_of_day": "true",
  "ai.caption_contest": "true",
  "ai.auto_thread_title": "true",
  "ai.sentiment_alerts": "true",
  "ai.toxicity_scorer": "true",
  "ai.context_aware_warning": "true",
  "ai.image_moderation": "true",
  "ai.spam_detection": "true",
  "ai.channel_health": "true",
  "ai.retention_predictions": "true",
  "ai.topic_clustering": "true",
  "ai.sentiment_over_time": "true",
  "ai.best_time_to_post": "true",
  "ai.chat_history_search": "true",
  "ai.roleplay_bot": "true",
  "ai.debate_bot": "true",
  "ai.mock_interviewer": "true",
  "ai.language_tutor": "true",
  "ai.story_generator": "true",
  "ai.mad_libs": "true",
  "ai.impersonation": "true",
  "ai.dream_interpreter": "true",
  "ai.therapist": "true",
  "ai.fortune_teller": "true",
  "ai.roast_generator": "true",

  // Game Toggles
  "games.trivia": "true",
  "games.wordle": "true",
  "games.emoji_guess": "true",
  "games.rps": "true",
  "games.eight_ball": "true",
  "games.coin_flip": "true",
  "games.dice": "true",
  "games.reaction_race": "true",
  "games.scavenger_hunt": "true",
  "games.casino": "true",
  "games.economy": "true",

  // Logging Toggles
  "logging.member_join": "true",
  "logging.member_leave": "true",
  "logging.member_ban": "true",
  "logging.member_unban": "true",
  "logging.message_delete": "true",
  "logging.message_edit": "true",
  "logging.channel_create": "true",
  "logging.channel_delete": "true",
  "logging.role_create": "true",
  "logging.role_delete": "true",
  "logging.voice_join": "true",
  "logging.voice_leave": "true",
  "logging.infraction_create": "true",

  // Engagement Config
  "engagement.xp_per_message": "10",
  "engagement.xp_per_voice_minute": "5",
  "engagement.xp_cooldown_seconds": "30",
  "engagement.level_formula": "100 * level ^ 2",
  "engagement.xp_level_announce": "true",
  "engagement.birthday_announce_time": "09:00",
  "engagement.streak_min_messages": "1",

  // Economy Config
  "economy.currency_name": "Coins",
  "economy.currency_symbol": "🪙",
  "economy.daily_bonus": "50",
  "economy.message_reward": "2",
  "economy.voice_reward_per_minute": "1",

  // Automation Config
  "automation.command_cooldown": "5",
  "automation.max_custom_commands": "50",
  "automation.welcome_message": "Welcome {user.mention} to {server}! Enjoy your stay! 🎉",
  "automation.goodbye_message": "{user.username} has left {server}. We'll miss you! 👋",
  "automation.welcome_channel_id": "",
  "automation.goodbye_channel_id": "",

  // Moderation Config
  "moderation.default_mute_duration": "3600",
  "moderation.max_warnings": "3",
  "moderation.auto_ban_on_max_warnings": "false",
  "moderation.raid_protection_join_threshold": "10",
  "moderation.raid_protection_window_seconds": "60",
  "moderation.spam_threshold_messages": "5",
  "moderation.spam_window_seconds": "5",

  // Notification Config
  "notifications.webhook_url": "",
  "notifications.webhook_events": "[]",
  "notifications.slack_webhook": "",
  "notifications.email_alerts": "",

  // Appearance
  "appearance.theme": "dark",
  "appearance.sidebar_collapsed": "false",
  "appearance.animation_speed": "normal",
};

async function seed() {
  // Check if already seeded
  const existing = sqlite
    .prepare("SELECT COUNT(*) as count FROM settings")
    .get() as { count: number };
  if (existing.count > 0) {
    console.log(
      `Database already has ${existing.count} settings. Skipping seed.`
    );
    return;
  }

  console.log("Seeding default settings...");
  const insert = sqlite.prepare(
    "INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, unixepoch())"
  );

  const transaction = sqlite.transaction(() => {
    for (const [key, value] of Object.entries(defaultSettings)) {
      insert.run(key, value);
    }
  });

  transaction();
  console.log(`Seeded ${Object.keys(defaultSettings).length} default settings.`);
}

seed();
