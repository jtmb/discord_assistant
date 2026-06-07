"use client";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { BookOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const DOCS_MARKDOWN = `
# Discord Assistant — Getting Started Guide

Welcome to **Discord Assistant**! This guide will walk you through everything needed to set up and start using your Discord server management panel.

---

## 1. Prerequisites

You'll need:

- A **Discord account** with Administrator or Manage Server permission on at least one server
- A **Discord Application** set up at the [Discord Developer Portal](https://discord.com/developers/applications)

---

## 2. Creating Your Discord Application

1. Go to [discord.com/developers/applications](https://discord.com/developers/applications)
2. Click **New Application** → give it a name (e.g., "My Discord Assistant")
3. Go to the **OAuth2** tab in the left sidebar
4. Under **Redirects**, add your app URL:
   - For local development: \`http://localhost:4005/api/auth/callback/discord\`
   - For production: \`https://your-domain.com/api/auth/callback/discord\`
5. Copy your **Client ID** and **Client Secret**
6. Go to the **Bot** tab → click **Reset Token** → copy the **Bot token**
7. Under **Privileged Gateway Intents**, enable:
   - ✅ Server Members Intent (MEMBERS)
   - ✅ Message Content Intent (MESSAGE CONTENT)
   - ✅ Presence Intent (PRESENCES)

---

## 3. Configuring the App (Settings Page)

Go to **Settings → Bot** tab and fill in:

| Field | What to paste |
|-------|--------------|
| **Bot token** | The token from Bot tab (step 6 above) |
| **Client ID** | Your application's Client ID |
| **Client Secret** | Your OAuth2 Client Secret |

Click **Save All**.

---

## 4. Inviting the Bot to Your Server

Go to the **Settings → Bots** tab and click **Start Bot**. Then use this invite URL:

\`\`\`
https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot
\`\`\`

Replace \`YOUR_CLIENT_ID\` with your actual Client ID. The \`permissions=8\` grants **Administrator** — ideal for a management bot. Open this URL in your browser, pick your server, and click **Authorize**.

---

## 5. Selecting Your Server in the Dashboard

After logging in with Discord:

1. Click the **server picker** in the top bar (it shows "Select a server" initially)
2. Choose a server you administer from the dropdown
3. The dashboard will reload with data from your selected server

> **Note**: You must have **Administrator** or **Manage Server** permissions in a server for it to appear in the list.

---

## 6. Dashboard Features

Once your server is connected, the dashboard shows:

| Tab | What it does |
|-----|-------------|
| **Dashboard** | Server overview, member growth, activity heatmap, top channels |
| **Members** | View, search, and manage all server members |
| **Moderation** | Infractions, auto-mod rules, audit logs, ban appeals |
| **Messages** | Message history, analytics, scheduled messages |
| **Automation** | Custom commands, welcome messages, auto-roles, reaction roles |
| **Engagement** | XP & leveling system, streaks, birthdays |
| **Games** | Trivia, economy system, wordle, dice, and more |
| **AI Features** | AI chatbot, moderation assistant, summarizer, sentiment analysis |
| **Logging** | Real-time event logs (joins, leaves, bans, messages, voice) |
| **Settings** | Configure every aspect of the bot |
| **Bots** | Start/stop the bot, view live logs |

---

## 7. Starting the Bot

Go to **Settings → Bots** tab, then:

1. Click **Start Bot** to connect it to your Discord server
2. Watch the live logs to see connection status
3. The bot will automatically:
   - Sync all members, roles, and channels to the database
   - Start listening for events (messages, member joins, etc.)
   - Begin running scheduled tasks

Click **Stop Bot** to shut it down gracefully.

---

## 8. Troubleshooting

### Bot won't start
- Make sure the **Bot token** is set correctly in Settings → Bot
- Check the bot logs for specific error messages
- Verify your bot has the required intents enabled

### Can't see my server in the picker
- Ensure you're logged in with the Discord account that owns/adminsters the server
- Check you have Administrator or Manage Server permissions
- Try logging out and back in

### Dashboard shows all zeros
- The bot needs to be running to sync data
- Start it from the **Bots** tab
- Wait for the initial sync to complete (check logs)

### Port conflicts
- The web app runs on port **4005**
- If that port is in use, stop the conflicting process: \`lsof -ti:4005 | xargs kill -9\`

---

## 9. Development

\`\`\`bash
# Start the web dashboard
npm run dev

# Start the bot (dev mode, auto-restart on changes)
npm run bot:dev

# Push database schema changes
npm run db:push

# Open Drizzle Studio (DB GUI)
npm run db:studio
\`\`\`

The database is stored at \`./data/discord-assistant.db\` (SQLite with WAL mode).

---

For more help, check the [Discord.js Guide](https://discordjs.guide/) or the [NextAuth.js docs](https://next-auth.js.org/).
`;

export function DocumentationPanel() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <BookOpen className="w-5 h-5" />
          Documentation
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="prose prose-invert prose-sm max-w-none
          prose-headings:text-text-primary
          prose-h1:text-2xl prose-h1:font-bold prose-h1:mt-8 prose-h1:mb-4 prose-h1:pb-2 prose-h1:border-b prose-h1:border-border
          prose-h2:text-xl prose-h2:font-semibold prose-h2:mt-6 prose-h2:mb-3 prose-h2:pb-1 prose-h2:border-b prose-h2:border-border-subtle
          prose-h3:text-lg prose-h3:font-semibold prose-h3:mt-5 prose-h3:mb-2
          prose-p:text-text-secondary prose-p:leading-relaxed prose-p:my-3
          prose-a:text-blurple prose-a:no-underline hover:prose-a:underline
          prose-code:bg-surface-hover prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-sm prose-code:text-text-primary prose-code:before:content-none prose-code:after:content-none
          prose-pre:bg-black/50 prose-pre:border prose-pre:border-border prose-pre:rounded-lg
          prose-li:text-text-secondary prose-li:my-1
          prose-strong:text-text-primary
          prose-table:border-collapse prose-th:border prose-th:border-border prose-th:bg-surface-hover prose-th:px-3 prose-th:py-2 prose-th:text-xs prose-th:font-semibold prose-th:text-text-primary
          prose-td:border prose-td:border-border prose-td:px-3 prose-td:py-2 prose-td:text-sm prose-td:text-text-secondary
          prose-hr:border-border
          prose-blockquote:border-l-blurple prose-blockquote:bg-surface-hover/50 prose-blockquote:rounded-r-lg prose-blockquote:py-2 prose-blockquote:px-4 prose-blockquote:text-text-secondary
        ">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {DOCS_MARKDOWN}
          </ReactMarkdown>
        </div>
      </CardContent>
    </Card>
  );
}
