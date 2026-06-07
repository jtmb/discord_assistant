## Project Overview
Generate a complete, production-ready **Discord Server Assistant** web application with an integrated Discord bot. The app is a self-hosted web panel for managing every aspect of a Discord server — analytics, members, moderation, automation, AI features, games, logging, and more.

## Tech Stack
- **Frontend & Backend**: Next.js 16 (App Router) with TypeScript
- **Database**: SQLite via `better-sqlite3` with **Drizzle ORM**
- **CSS**: Tailwind CSS v4
- **UI Library**: shadcn/ui (Radix primitives, styled with Tailwind)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Auth**: next-auth v5 (Auth.js) with Discord OAuth2 provider
- **Discord Bot**: discord.js v14 (separate entry point, shares DB)
- **AI/LLM**: OpenAI-compatible API — **supports both OpenAI and LM Studio** (configurable endpoint URL in settings)
- **Theme**: next-themes (dark/light toggle)
- **Deployment**: Docker with docker-compose (minimal env vars, everything configured via UI)

## Architecture
- **Single codebase** — Next.js serves both the web panel and REST API routes
- **Discord bot runs as a separate Node.js process** alongside Next.js
- **Both processes share the same SQLite database file**
- **All settings stored in the database** — minimal env vars (only Discord OAuth credentials, Discord bot token, and DB path)
- **Server-Sent Events (SSE)** for real-time push from bot to web panel

## Features (ALL must be implemented, fully working, and toggleable on/off via Settings)

### 1. 📊 Analytics & Dashboard
- Server overview dashboard showing: members online, message volume, active channels
- Member growth over time (joins/leaves line chart)
- Activity heatmap (busiest days/hours)
- Top channels by message count bar chart
- Most active members leaderboard
- Role distribution pie chart
- Bot vs human member ratio

### 2. 👥 Member Management
- Searchable member directory table with filters (role, join date, activity, status)
- Join/leave timeline view
- Role assignment/removal from web panel
- Member notes / internal moderation notes
- Account age & risk indicators (flag new/suspicious accounts)

### 3. 🛡️ Moderation
- Infraction logging (warn, mute, kick, ban) with reasons & evidence
- Audit log viewer with search & filters (action type, user, date range)
- Auto-mod rule configuration UI (keyword filters, spam detection, raid protection)
- Ban appeal queue (track and manage appeals)
- Slowmode scheduler per channel

### 4. 💬 Message Tracking
- Recently deleted messages log
- Edited message history viewer
- Full-text message search across all channels
- Attachment/image gallery (grid view of all shared media)
- Pinned messages manager (view/manage all pins across channels)

### 5. ⚙️ Server Configuration
- Channel overview with settings (topic, slowmode, type, permissions summary)
- Permission explorer (visual map of who can access/do what in each channel)
- Emoji & sticker manager (upload, rename, delete from web UI)
- Integration & webhook viewer
- Scheduled messages (create recurring posts)

### 6. 🤖 Automation
- Custom text command builder (create simple text-response commands without coding)
- Welcome / goodbye message designer with rich preview
- Auto-role rules (assign roles based on join date, message count, or reaction to a specific message)
- Reaction role setup UI
- Poll & giveaway creator

### 7. 🎮 Engagement
- XP / leveling system with leaderboard
- Birthday tracker with automatic announcements
- Event calendar (sync with Discord scheduled events)
- Voice channel activity tracking (who joined/left, duration)
- Activity streaks ("Posted 7 days in a row" milestones)

### 8. 🔔 Logging & Alerts
- Configurable event logging — toggle individual event types (joins, leaves, bans, edits, deletes, voice channel changes)
- External webhook alerts (push to Slack, email, or custom webhook URLs)

### 9. 🎮 Games & Competitions
- Trivia bot — scheduled quizzes with categories & leaderboard
- Wordle / Daily puzzle — server-wide daily word challenge
- Emoji guessing game — guess word/phrase from emoji clues
- Slash command games — rock-paper-scissors, 8-ball, coin flip, dice roll
- Reaction racing — first to react wins (speed-based mini-games)
- Scavenger hunts — hide clues in channels, members race to solve them
- Casino / Economy system — virtual currency earned from activity, spent on games or role unlocks

### 10. 🤖 AI Assistant Features (all powered by configurable OpenAI/LM Studio endpoint)
- **Server Q&A Bot** — RAG-style AI that answers questions from existing server chat history
- **AI Summarizer** — "TL;DR this channel" — summarize last N messages or a thread
- **AI Moderation Assistant** — Analyze reports and suggest whether to take action
- **AI-Generated Welcome Messages** — Personalized welcome posts per user
- **Quote of the Day / Roast of the Day** — AI picks funny or meaningful server moments
- **Role Recommendation** — AI suggests roles for members based on activity patterns
- **Custom Chatbot Persona** — Configurable bot personality for general chat
- **AI Blog/Newsletter Generator** — Summarize server activity into weekly digest
- **AI Event Description Writer** — Auto-generate event descriptions from keywords
- **AI Prompt of the Day** — Daily thought-provoking question to spark conversation
- **AI Caption Contest** — Post image, members caption, AI judges the best
- **Auto-Thread Title** — When a channel drifts off-topic, AI suggests a thread title
- **Sentiment Alerts** — Detect hostile conversations before rules are broken
- **Toxicity Scorer** — Rate message toxicity on a scale, auto-flag high scores
- **Context-Aware Warning** — AI drafts warning messages tailored to infractions
- **Image Moderation** — Vision model detects NSFW or policy-violating images
- **Spam Pattern Detection** — ML-based detection of unusual posting patterns
- **Channel Health Score** — AI rates each channel's engagement and suggests improvements
- **Member Retention Predictions** — Flag members at risk of leaving based on activity drop-off
- **Topic Clustering** — Show trending topics in the server
- **Sentiment Over Time** — Chart showing overall server mood over days/weeks
- **Best Time to Post** — AI recommends optimal posting times
- **AI Chat History Search** — Natural language queries: "What did we decide about the event date?"
- **Roleplay / Lore Bot** — AI maintains a persistent world/story for members
- **Debate Bot** — AI takes opposing sides for friendly debates
- **Mock Interviewer** — Practice interviews (useful for study servers)
- **Language Tutor** — AI corrects grammar for language-learning servers
- **AI Soundboard Voice** — TTS in voice channels with different character voices
- **AI Story Generator** — Collaborative writing: members add sentences, AI continues
- **AI Mad Libs** — Fill-in-the-blank stories
- **AI Impersonation (opt-in)** — Users can let AI reply as them when AFK (clearly labeled)
- **Dream Interpreter** — Members DM dreams, AI interprets for fun
- **AI Therapist (joke)** — Parody "therapist" bot for venting about server drama
- **Fortune Teller / Zodiac Bot** — Daily horoscope, tarot card pulls
- **Roast / Compliment Generator** — @someone for a personalized roast or compliment

### 11. 🎨 Personalization & Expression
- Profile badges — unlockable (e.g., "First 100", "Chatty", "Helper")
- Server theme polls — vote on aesthetics, nicknames, inside jokes
- Birthday / Anniversary celebrations — auto-generated posts with confetti + pings
- Voice channel soundboard uploader — mods upload custom sounds
- Custom reaction packs — server-specific emoji/auto-reaction combos
- Quotes board — members vote on funny quotes, Hall of Fame page
- Teams / Clans — members form teams, team-vs-team stat tracking
- Secret Santa / Gift Exchange — auto-match participants, anonymous messages

## Settings & Configuration
- **ALL features must have a toggle** in the Settings UI to enable/disable them
- **ALL AI features must have configurable parameters** (model name, endpoint URL, temperature, max tokens, system prompt)
- **LM Studio support**: The AI provider settings must include:
  - `API Endpoint URL` (default: `http://localhost:1234/v1` for LM Studio)
  - `Model Name` (default: `local-model`)
  - Dropdown to switch between OpenAI / LM Studio / Custom
  - API Key (optional — LM Studio doesn't need one)
- **Minimal env vars** — only what's absolutely required at startup:
  - `DISCORD_CLIENT_ID`
  - `DISCORD_CLIENT_SECRET`
  - `DISCORD_BOT_TOKEN`
  - `NEXTAUTH_SECRET`
  - `DATABASE_PATH` (default: `./data/discord-assistant.db`)
  - `NEXT_PUBLIC_APP_URL`
- **Everything else** is configured through the web UI settings panel and stored in SQLite
- Settings sections: General (server name, language), Discord (bot token, guild ID), AI Provider, Feature Toggles, Logging (which events to log), Notification (webhook URLs), Automation (command prefixes, cooldowns), Engagement (XP rates, level rewards), Games (trivia categories, economy rates)

## Design System

### Color Palette
```css
--background:         #1E1F22
--surface:            #2B2D31
--surface-hover:      #35373C
--surface-active:     #3F4148
--border:             #3F4148
--border-strong:      #5C5E66
--blurple:            #5865F2
--blurple-hover:      #4752C4
--green:              #57F287
--yellow:             #FEE75C
--red:                #ED4245
--fuchsia:            #EB459E
--text-primary:       #DBDEE1
--text-secondary:     #B5BAC1
--text-muted:         #72767D
--text-link:          #00A8FC
```

### Typography
- Font: Inter (sans), JetBrains Mono (mono)
- Scale: 0.75rem → 2.25rem (xs → 4xl)

### Layout
- Desktop: 240px sidebar (collapsible to 60px icons-only), 48px topbar, max content width 1440px
- Tablet: sidebar collapsed, 2-column grids
- Mobile: bottom nav bar, single column

### Component Principles
- Cards: dark surface, rounded-lg, subtle border, padding-4
- Tables: full-width, alternating row hover, sticky header, sort arrows
- Modals: centered overlay, backdrop blur, rounded-xl, shadow-xl
- Inputs: rounded-md, surface-hover bg, blurple focus ring
- Buttons: rounded-md, bold text, hover lift shadow
- Badges: rounded-full, text-xs, role-colored dot
- Charts: dark grid lines, blurple fills, muted axes

## Database Schema (SQLite via Drizzle)

### Core Tables
```typescript
// Tables needed:
settings          — key/value pairs for all configuration
guilds            — Discord server info
members           — Discord member data + XP, badges, notes
roles             — Cached role data
channels          — Cached channel data
messages          — Cached messages for search
infractions       — Warn/mute/kick/ban records
xp_events         — XP earning log
birthdays         — Member birthdays
scheduled_messages — Recurring message configs
auto_roles        — Auto-role rules
reaction_roles    — Reaction role message configs
custom_commands   — Custom text commands
polls             — Poll data
giveaways         — Giveaway data  
trivia_sessions   — Trivia game sessions
economy           — Virtual currency balances
badges            — Badge definitions + member badges
event_logs        — Event log entries
audit_log_cache   — Discord audit log cache
appeals           — Ban appeals
quotes            — Quotes board entries
teams             — Team/clan data
team_members      — Team membership
voice_sessions    — Voice channel activity tracking
```

## Project Structure
```
discord_assistant/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── callback/route.ts
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── members/page.tsx
│   │   │   ├── moderation/page.tsx
│   │   │   ├── messages/page.tsx
│   │   │   ├── settings/page.tsx
│   │   │   ├── games/page.tsx
│   │   │   ├── ai/page.tsx
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── members/route.ts
│   │   │   ├── stats/route.ts
│   │   │   ├── moderation/route.ts
│   │   │   ├── settings/route.ts
│   │   │   └── ...
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/           # shadcn components
│   │   ├── layout/       # Sidebar, TopBar, Nav
│   │   ├── charts/       # Recharts wrappers
│   │   └── shared/       # StatCard, DataTable, etc.
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts
│   │   │   └── schema.ts
│   │   ├── auth.ts
│   │   ├── discord.ts
│   │   ├── ai.ts         # OpenAI-compatible client (works with LM Studio)
│   │   └── utils.ts
│   └── bot/
│       ├── index.ts
│       ├── commands/
│       ├── events/
│       └── services/
├── drizzle/
├── public/
├── data/                 # SQLite DB stored here
├── Dockerfile
├── docker-compose.yml
├── .env.example
├── next.config.ts
├── drizzle.config.ts
├── tailwind.config.ts
├── components.json       # shadcn config
└── package.json
```

## Docker Setup
- **Dockerfile**: Multi-stage build for Next.js, runs both web server and bot process
- **docker-compose.yml**: Single service with volume mount for SQLite data
- **Minimal env vars** — only the 6 listed above
- Data persisted at `./data/` on the host

## Important Implementation Details

1. **AI Provider Abstraction**: Create an AI service layer that abstracts OpenAI SDK — detect if using LM Studio (custom URL) vs OpenAI and configure the client accordingly. All AI features call through this single service.

2. **Feature Toggles**: Store feature_enabled booleans in the `settings` table. Every feature checks its toggle before executing. The UI shows/hides sections based on toggles.

3. **Bot ↔ Web Communication**: Use Server-Sent Events (SSE) endpoint that the bot pushes events to, so the web panel updates in real-time (new messages, member joins, infractions, etc.).

4. **Discord OAuth**: Use next-auth v5 with the Discord provider. Admins log in with their Discord account, and the app verifies they have admin permissions in the guild.

5. **Seed Data**: On first run, if the database is empty, seed default settings with all features enabled, sensible defaults for XP rates, economy rates, etc.

6. **Error Handling**: Every API route and bot command must have proper error handling. Show toast notifications in the web UI for failures.

7. **Dark Mode Default**: Default to dark theme. Light mode available via toggle.

Generate the **entire project** with every file fully implemented, every feature working, and the complete UI matching the design system above. Do not leave placeholders, TODOs, or "implement later" comments. Every component, API route, bot command, database migration, and settings page must be complete and functional.