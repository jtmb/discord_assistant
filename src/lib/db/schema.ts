import { sqliteTable, text, integer, real, blob, primaryKey } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ───── Core Configuration ─────
export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const guilds = sqliteTable("guilds", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  icon: text("icon"),
  ownerId: text("owner_id").notNull(),
  memberCount: integer("member_count").default(0),
  joinedAt: integer("joined_at", { mode: "timestamp" }),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ───── Members & Roles ─────
export const roles = sqliteTable("roles", {
  id: text("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  name: text("name").notNull(),
  color: integer("color").default(0),
  position: integer("position").default(0),
  permissions: text("permissions").default("0"),
  hoist: integer("hoist", { mode: "boolean" }).default(false),
  managed: integer("managed", { mode: "boolean" }).default(false),
  mentionable: integer("mentionable", { mode: "boolean" }).default(false),
});

export const members = sqliteTable("members", {
  id: text("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  username: text("username").notNull(),
  discriminator: text("discriminator").default("0"),
  avatar: text("avatar"),
  nickname: text("nickname"),
  joinedAt: integer("joined_at", { mode: "timestamp" }),
  lastActive: integer("last_active", { mode: "timestamp" }),
  isBot: integer("is_bot", { mode: "boolean" }).default(false),
  xp: integer("xp").default(0),
  level: integer("level").default(1),
  currency: integer("currency").default(0),
  streakDays: integer("streak_days").default(0),
  lastStreakDate: integer("last_streak_date", { mode: "timestamp" }),
  messageCount: integer("message_count").default(0),
  voiceSeconds: integer("voice_seconds").default(0),
  notes: text("notes").default(""),
  flags: integer("flags").default(0),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const memberRoles = sqliteTable("member_roles", {
  memberId: text("member_id").notNull(),
  roleId: text("role_id").notNull(),
});

// ───── Channels ─────
export const channels = sqliteTable("channels", {
  id: text("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  name: text("name").notNull(),
  type: integer("type").notNull().default(0), // 0=text, 2=voice, 4=category, etc
  parentId: text("parent_id"),
  topic: text("topic").default(""),
  position: integer("position").default(0),
  slowmode: integer("slowmode").default(0),
  nsfw: integer("nsfw", { mode: "boolean" }).default(false),
  permissionOverwrites: text("permission_overwrites").default("[]"),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ───── Messages ─────
export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  channelId: text("channel_id").notNull(),
  authorId: text("author_id").notNull(),
  authorUsername: text("author_username").notNull(),
  content: text("content").default(""),
  attachments: text("attachments").default("[]"),
  embeds: text("embeds").default("[]"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  editedAt: integer("edited_at", { mode: "timestamp" }),
  deletedAt: integer("deleted_at", { mode: "timestamp" }),
  isPinned: integer("is_pinned", { mode: "boolean" }).default(false),
  toxicity: real("toxicity"),
  sentiment: real("sentiment"),
  toxicityFlagged: integer("toxicity_flagged", { mode: "boolean" }).default(false),
});

export const deletedMessages = sqliteTable("deleted_messages", {
  id: text("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  channelId: text("channel_id").notNull(),
  channelName: text("channel_name").default(""),
  authorId: text("author_id").notNull(),
  authorUsername: text("author_username").notNull(),
  content: text("content").default(""),
  attachments: text("attachments").default("[]"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  deletedAt: integer("deleted_at", { mode: "timestamp" }).notNull(),
});

export const editedMessages = sqliteTable("edited_messages", {
  id: text("id").primaryKey(),
  messageId: text("message_id").notNull(),
  guildId: text("guild_id").notNull(),
  channelId: text("channel_id").notNull(),
  channelName: text("channel_name").default(""),
  authorId: text("author_id").notNull(),
  authorUsername: text("author_username").notNull(),
  oldContent: text("old_content").default(""),
  newContent: text("new_content").default(""),
  editedAt: integer("edited_at", { mode: "timestamp" }).notNull(),
});

// ───── Moderation ─────
export const infractions = sqliteTable("infractions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  memberId: text("member_id").notNull(),
  memberUsername: text("member_username").notNull(),
  moderatorId: text("moderator_id").notNull(),
  moderatorUsername: text("moderator_username").notNull(),
  type: text("type").notNull(), // warn, mute, kick, ban, unban, unmute
  reason: text("reason").default(""),
  evidence: text("evidence").default(""),
  duration: integer("duration"), // minutes for temp mute/ban
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  expiresAt: integer("expires_at", { mode: "timestamp" }),
  active: integer("active", { mode: "boolean" }).default(true),
});

export const automodRules = sqliteTable("automod_rules", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(), // keyword, spam, raid, mention_spam, link_filter
  config: text("config").notNull().default("{}"), // JSON config
  action: text("action").notNull().default("warn"), // warn, mute, kick, ban, delete
  enabled: integer("enabled", { mode: "boolean" }).default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const auditLogCache = sqliteTable("audit_log_cache", {
  id: text("id").primaryKey(),
  guildId: text("guild_id").notNull(),
  actionType: text("action_type").notNull(),
  executorId: text("executor_id"),
  targetId: text("target_id"),
  reason: text("reason").default(""),
  changes: text("changes").default("[]"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const appeals = sqliteTable("appeals", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  memberId: text("member_id").notNull(),
  memberUsername: text("member_username").notNull(),
  infractionType: text("infraction_type").notNull(),
  reason: text("reason").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, denied
  moderatorNotes: text("moderator_notes").default(""),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  resolvedAt: integer("resolved_at", { mode: "timestamp" }),
});

// ───── Automation ─────
export const customCommands = sqliteTable("custom_commands", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  trigger: text("trigger").notNull(),
  response: text("response").notNull(),
  cooldown: integer("cooldown").default(5), // seconds
  allowedRoles: text("allowed_roles").default("[]"),
  allowedChannels: text("allowed_channels").default("[]"),
  embedEnabled: integer("embed_enabled", { mode: "boolean" }).default(false),
  embedTitle: text("embed_title").default(""),
  embedColor: text("embed_color").default("#5865F2"),
  enabled: integer("enabled", { mode: "boolean" }).default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const autoRoles = sqliteTable("auto_roles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  roleId: text("role_id").notNull(),
  type: text("type").notNull(), // on_join, time_based, message_count, reaction
  config: text("config").notNull().default("{}"), // JSON: { days, count, messageId, emoji }
  enabled: integer("enabled", { mode: "boolean" }).default(true),
});

export const reactionRoles = sqliteTable("reaction_roles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  channelId: text("channel_id").notNull(),
  messageId: text("message_id").notNull(),
  emoji: text("emoji").notNull(),
  roleId: text("role_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const scheduledMessages = sqliteTable("scheduled_messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  channelId: text("channel_id").notNull(),
  content: text("content").notNull(),
  cronExpression: text("cron_expression").notNull(),
  embedEnabled: integer("embed_enabled", { mode: "boolean" }).default(false),
  embedTitle: text("embed_title").default(""),
  embedColor: text("embed_color").default("#5865F2"),
  enabled: integer("enabled", { mode: "boolean" }).default(true),
  lastSentAt: integer("last_sent_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ───── Engagement ─────
export const xpEvents = sqliteTable("xp_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  memberId: text("member_id").notNull(),
  amount: integer("amount").notNull(),
  source: text("source").notNull(), // message, voice, bonus
  channelId: text("channel_id"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const birthdays = sqliteTable("birthdays", {
  memberId: text("member_id").primaryKey(),
  guildId: text("guild_id").notNull(),
  month: integer("month").notNull(), // 1-12
  day: integer("day").notNull(), // 1-31
  announced: integer("announced", { mode: "boolean" }).default(false),
  announcementYear: integer("announcement_year"),
});

export const voiceSessions = sqliteTable("voice_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  memberId: text("member_id").notNull(),
  channelId: text("channel_id").notNull(),
  channelName: text("channel_name").default(""),
  joinedAt: integer("joined_at", { mode: "timestamp" }).notNull(),
  leftAt: integer("left_at", { mode: "timestamp" }),
  duration: integer("duration").default(0), // seconds
});

// ───── Games ─────
export const polls = sqliteTable("polls", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  channelId: text("channel_id").notNull(),
  messageId: text("message_id"),
  question: text("question").notNull(),
  options: text("options").notNull(), // JSON array
  votes: text("votes").default("{}"), // JSON: { optionIndex: [userId, ...] }
  creatorId: text("creator_id").notNull(),
  durationMinutes: integer("duration_minutes"),
  allowMultiple: integer("allow_multiple", { mode: "boolean" }).default(false),
  endedAt: integer("ended_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const giveaways = sqliteTable("giveaways", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  channelId: text("channel_id").notNull(),
  messageId: text("message_id"),
  prize: text("prize").notNull(),
  description: text("description").default(""),
  winnerCount: integer("winner_count").default(1),
  durationMinutes: integer("duration_minutes").notNull(),
  entries: text("entries").default("[]"), // JSON array of userIds
  winners: text("winners").default("[]"),
  endedAt: integer("ended_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const triviaSessions = sqliteTable("trivia_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  channelId: text("channel_id").notNull(),
  category: text("category").default("general"),
  questionCount: integer("question_count").default(10),
  scores: text("scores").default("{}"), // JSON: { userId: score }
  status: text("status").notNull().default("pending"), // pending, active, completed
  startedAt: integer("started_at", { mode: "timestamp" }),
  endedAt: integer("ended_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const triviaQuestions = sqliteTable("trivia_questions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  category: text("category").notNull().default("general"),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  alternatives: text("alternatives").default("[]"), // accepted alternative answers
  difficulty: text("difficulty").default("medium"), // easy, medium, hard
});

export const economyTransactions = sqliteTable("economy_transactions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  memberId: text("member_id").notNull(),
  amount: integer("amount").notNull(),
  type: text("type").notNull(), // earn, spend, transfer, bonus, game_win, game_loss
  description: text("description").default(""),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ───── Badges ─────
export const badges = sqliteTable("badges", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  name: text("name").notNull(),
  description: text("description").default(""),
  icon: text("icon").default("🏅"),
  color: text("color").default("#5865F2"),
  requirementType: text("requirement_type").default("manual"), // manual, xp, message_count, join_date, streak
  requirementValue: integer("requirement_value").default(0),
});

export const memberBadges = sqliteTable("member_badges", {
  memberId: text("member_id").notNull(),
  badgeId: integer("badge_id").notNull(),
  awardedAt: integer("awarded_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
  awardedBy: text("awarded_by").default("system"),
});

// ───── Event Logging ─────
export const eventLogs = sqliteTable("event_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  type: text("type").notNull(), // member_join, member_leave, message_delete, etc
  data: text("data").notNull().default("{}"), // JSON payload
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ───── Community ─────
export const quotes = sqliteTable("quotes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  content: text("content").notNull(),
  authorId: text("author_id").notNull(),
  authorUsername: text("author_username").notNull(),
  submittedById: text("submitted_by_id").notNull(),
  votes: integer("votes").default(0),
  approved: integer("approved", { mode: "boolean" }).default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const teams = sqliteTable("teams", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  name: text("name").notNull(),
  description: text("description").default(""),
  icon: text("icon").default("👥"),
  color: text("color").default("#5865F2"),
  ownerId: text("owner_id").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

export const teamMembers = sqliteTable("team_members", {
  teamId: integer("team_id").notNull(),
  memberId: text("member_id").notNull(),
  joinedAt: integer("joined_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

// ───── Streak Tracking ─────
export const streakHistory = sqliteTable("streak_history", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  guildId: text("guild_id").notNull(),
  memberId: text("member_id").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
  messageCount: integer("message_count").default(0),
  voiceSeconds: integer("voice_seconds").default(0),
});

// ───── Session / Auth (next-auth) ─────
export const accounts = sqliteTable("accounts", {
  userId: text("user_id").notNull(),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
}, (table) => ({
  compositePk: primaryKey({ columns: [table.provider, table.providerAccountId] }),
}));

export const sessions = sqliteTable("sessions", {
  sessionToken: text("session_token").primaryKey(),
  userId: text("user_id").notNull(),
  expires: integer("expires", { mode: "timestamp" }).notNull(),
});

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  name: text("name"),
  email: text("email"),
  emailVerified: integer("email_verified", { mode: "timestamp" }),
  image: text("image"),
  discordId: text("discord_id"),
  isAdmin: integer("is_admin", { mode: "boolean" }).default(false),
});

export const verificationTokens = sqliteTable("verification_tokens", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: integer("expires", { mode: "timestamp" }).notNull(),
});
