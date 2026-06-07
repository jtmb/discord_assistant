"use client";

import { PageHeader } from "@/components/shared/PageHeader";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  CheckCircle2,
  Copy,
  ExternalLink,
  Terminal,
  Key,
  Link2,
  Server,
  Rocket,
  AlertTriangle,
  Lightbulb,
  Info,
  ChevronRight,
  ArrowRight,
  Code2,
  Database,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

/* ─── Reusable sub-components ─── */

function StepNumber({ n }: { n: number }) {
  return (
    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blurple flex items-center justify-center text-white text-xs font-bold shadow-[0_0_10px_rgba(88,101,242,0.4)]">
      {n}
    </span>
  );
}

function CodeBlock({ code, lang }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <div className="group relative my-4 rounded-lg border border-border bg-black/40 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-surface-hover border-b border-border">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-text-muted">
          {lang || "shell"}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors"
        >
          {copied ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-green" />
              <span className="text-green">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-sm font-mono text-green/90 leading-relaxed whitespace-pre-wrap break-all">
        {code}
      </pre>
    </div>
  );
}

function TipBox({ icon: Icon, title, children, variant = "info" }: {
  icon?: LucideIcon;
  title: string;
  children: React.ReactNode;
  variant?: "info" | "warning" | "tip" | "danger";
}) {
  const variants = {
    info:    "border-blurple/30 bg-blurple/5 [&_h4]:text-blurple",
    warning: "border-yellow/30 bg-yellow/5 [&_h4]:text-yellow",
    tip:     "border-green/30 bg-green/5 [&_h4]:text-green",
    danger:  "border-red/30 bg-red/5 [&_h4]:text-red",
  };
  const icons = {
    info:    Info,
    warning: AlertTriangle,
    tip:     Lightbulb,
    danger:  AlertTriangle,
  };
  const IconC = Icon || icons[variant];

  return (
    <div className={cn("my-5 rounded-lg border p-4 flex gap-3", variants[variant])}>
      <IconC className="w-5 h-5 flex-shrink-0 mt-0.5 text-text-muted" />
      <div>
        <h4 className="text-sm font-semibold mb-1">{title}</h4>
        <div className="text-sm text-text-secondary leading-relaxed">{children}</div>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: React.ReactNode }) {
  return (
    <Card className="scroll-mt-20">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blurple/15 flex items-center justify-center flex-shrink-0">
            <Icon className="w-4.5 h-4.5 text-blurple" />
          </div>
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">{children}</CardContent>
    </Card>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 group">
      <StepNumber n={n} />
      <div className="text-sm text-text-secondary leading-relaxed pt-0.5">{children}</div>
    </div>
  );
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="px-1.5 py-0.5 rounded bg-surface-active text-sm font-mono text-text-primary">
      {children}
    </code>
  );
}

function Link({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-blurple hover:underline font-medium"
    >
      {children}
      <ExternalLink className="w-3 h-3" />
    </a>
  );
}

/* ─── Section content components ─── */

function PrerequisitesSection() {
  return (
    <Section icon={CheckCircle2} title="1. Prerequisites">
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="rounded-lg bg-surface-hover p-4 border border-border flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-blurple/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Server className="w-4 h-4 text-blurple" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-0.5">Discord Account</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Must have <strong>Administrator</strong> or <strong>Manage Server</strong> permission on at least one server.
            </p>
          </div>
        </div>
        <div className="rounded-lg bg-surface-hover p-4 border border-border flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-blurple/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Wrench className="w-4 h-4 text-blurple" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary mb-0.5">Discord Application</h3>
            <p className="text-xs text-text-secondary leading-relaxed">
              Create one at{" "}
              <Link href="https://discord.com/developers/applications">Discord Developer Portal</Link>
            </p>
          </div>
        </div>
      </div>
    </Section>
  );
}

function CreateAppSection() {
  return (
    <Section icon={Rocket} title="2. Creating Your Discord Application">
      <div className="space-y-3">
        <Step n={1}>
          Go to{" "}
          <Link href="https://discord.com/developers/applications">discord.com/developers/applications</Link>
          {" "}and click <strong>New Application</strong> → give it a name (e.g. &ldquo;My Discord Assistant&rdquo;).
        </Step>
        <Step n={2}>
          Go to the <strong>OAuth2</strong> tab in the left sidebar. Under <strong>Redirects</strong>, add:
          <CodeBlock code="http://localhost:4005/api/auth/callback/discord" />
          <p className="text-xs text-text-muted mt-1">
            For production, use <InlineCode>https://your-domain.com/api/auth/callback/discord</InlineCode>
          </p>
        </Step>
        <Step n={3}>
          Copy your <strong>Client ID</strong> and <strong>Client Secret</strong> from the OAuth2 tab.
        </Step>
        <Step n={4}>
          Go to the <strong>Bot</strong> tab → click <strong>Reset Token</strong> → copy the <strong>Bot token</strong>.
        </Step>
        <Step n={5}>
          Under <strong>Privileged Gateway Intents</strong>, enable:
          <div className="mt-2 space-y-1.5">
            {[
              "Server Members Intent",
              "Message Content Intent",
              "Presence Intent",
            ].map((intent) => (
              <div key={intent} className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="w-4 h-4 text-green flex-shrink-0" />
                <span>{intent}</span>
              </div>
            ))}
          </div>
        </Step>
      </div>
      <TipBox variant="warning" title="Important" icon={AlertTriangle}>
        Without these intents enabled, the bot won&apos;t be able to read messages or see member data.
      </TipBox>
    </Section>
  );
}

function ConfigureSection() {
  return (
    <Section icon={Key} title="3. Configuring the App">
      <p className="text-sm text-text-secondary leading-relaxed">
        Go to <strong>Settings → Bot</strong> in the dashboard sidebar and fill in these fields:
      </p>
      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-surface-hover">
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-primary uppercase tracking-wider border-b border-border">Field</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-text-primary uppercase tracking-wider border-b border-border">Where to find it</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            <tr>
              <td className="px-4 py-3 font-mono text-sm text-text-primary">Bot token</td>
              <td className="px-4 py-3 text-text-secondary">Bot tab → Reset Token</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-sm text-text-primary">Client ID</td>
              <td className="px-4 py-3 text-text-secondary">OAuth2 → Client ID</td>
            </tr>
            <tr>
              <td className="px-4 py-3 font-mono text-sm text-text-primary">Client Secret</td>
              <td className="px-4 py-3 text-text-secondary">OAuth2 → Client Secret</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="text-sm text-text-secondary leading-relaxed">
        Click <strong>Save All</strong> when you&apos;re done.
      </p>
    </Section>
  );
}

function InviteSection() {
  return (
    <Section icon={Link2} title="4. Inviting the Bot to Your Server">
      <div className="space-y-3">
        <Step n={1}>
          Go to <strong>Settings → Bots</strong> and click <strong>Start Bot</strong>.
        </Step>
        <Step n={2}>
          Open this invite URL in your browser:
          <CodeBlock code="https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot" />
          <p className="text-xs text-text-muted mt-1">
            Replace <InlineCode>YOUR_CLIENT_ID</InlineCode> with your actual Client ID.
          </p>
        </Step>
        <Step n={3}>
          Pick your server from the dropdown and click <strong>Authorize</strong>.
        </Step>
      </div>
      <TipBox variant="tip" title="Pro tip" icon={Lightbulb}>
        The <InlineCode>permissions=8</InlineCode> grants <strong>Administrator</strong> — ideal for a management bot.
        You can restrict permissions later if needed.
      </TipBox>
    </Section>
  );
}

function SelectServerSection() {
  return (
    <Section icon={Server} title="5. Selecting Your Server in the Dashboard">
      <div className="space-y-3">
        <Step n={1}>
          Click the <strong>server picker</strong> in the top bar (it shows &ldquo;Select a server&rdquo; initially).
        </Step>
        <Step n={2}>
          Choose a server you administer from the dropdown.
        </Step>
        <Step n={3}>
          The dashboard will reload with data from your selected server.
        </Step>
      </div>
      <TipBox variant="info" title="Note">
        You must have <strong>Administrator</strong> or <strong>Manage Server</strong> permissions in a server for it to appear in the list.
      </TipBox>
    </Section>
  );
}

function FeaturesSection() {
  const features = [
    { icon: LayoutDashboardIcon, label: "Dashboard", desc: "Server overview, member growth, activity heatmap, top channels" },
    { icon: UsersIcon, label: "Members", desc: "View, search, and manage all server members" },
    { icon: ShieldIcon, label: "Moderation", desc: "Infractions, auto-mod rules, audit logs, ban appeals" },
    { icon: MessageSquareIcon, label: "Messages", desc: "Message history, analytics, scheduled messages" },
    { icon: ZapIcon, label: "Automation", desc: "Custom commands, welcome messages, auto-roles, reaction roles" },
    { icon: HeartIcon, label: "Engagement", desc: "XP & leveling system, streaks, birthdays" },
    { icon: Gamepad2Icon, label: "Games", desc: "Trivia, economy system, wordle, dice, and more" },
    { icon: SparklesIcon, label: "AI Features", desc: "AI chatbot, moderation assistant, summarizer, sentiment analysis" },
    { icon: BellIcon, label: "Logging", desc: "Real-time event logs (joins, leaves, bans, messages, voice)" },
    { icon: SettingsIcon, label: "Settings", desc: "Configure every aspect of the bot" },
  ];

  return (
    <Section icon={BookOpen} title="6. Dashboard Features">
      <div className="grid sm:grid-cols-2 gap-2">
        {features.map((f) => (
          <div key={f.label} className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface-hover transition-colors">
            <f.icon className="w-4 h-4 text-blurple flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-semibold text-text-primary">{f.label}</h4>
              <p className="text-xs text-text-muted leading-relaxed">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* Lazy imports for the features icons (re-using from local scope to avoid import bloat) */
import {
  LayoutDashboard as LayoutDashboardIcon,
  Users as UsersIcon,
  Shield as ShieldIcon,
  MessageSquare as MessageSquareIcon,
  Zap as ZapIcon,
  Heart as HeartIcon,
  Gamepad2 as Gamepad2Icon,
  Sparkles as SparklesIcon,
  Bell as BellIcon,
  Settings as SettingsIcon,
} from "lucide-react";

function StartBotSection() {
  return (
    <Section icon={Terminal} title="7. Starting the Bot">
      <div className="space-y-3">
        <Step n={1}>
          Go to <strong>Settings → Bots</strong> and click <strong>Start Bot</strong> to connect it to Discord.
        </Step>
        <Step n={2}>
          Watch the live logs to see connection status — it will show &ldquo;Ready&rdquo; when connected.
        </Step>
        <Step n={3}>
          The bot will automatically:
          <ul className="mt-2 space-y-1.5 list-none">
            {[
              "Sync all members, roles, and channels to the database",
              "Begin listening for events (messages, member joins, etc.)",
              "Start running any scheduled tasks",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm">
                <ArrowRight className="w-3.5 h-3.5 text-blurple flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </Step>
      </div>
      <TipBox variant="info" title="Stopping">
        Click <strong>Stop Bot</strong> to shut it down gracefully. It sends SIGTERM first and waits for a clean exit.
      </TipBox>
    </Section>
  );
}

function TroubleshootingSection() {
  const issues = [
    {
      icon: AlertTriangle,
      title: "Bot won't start",
      tips: [
        "Make sure the Bot token is set correctly in Settings → Bot",
        "Check the bot logs (in the Bots tab) for specific error messages",
        "Verify your bot has the required intents enabled (see step 2)",
      ],
    },
    {
      icon: Server,
      title: "Can't see my server in the picker",
      tips: [
        "Ensure you're logged in with the Discord account that owns/administers the server",
        "Check you have Administrator or Manage Server permissions on that server",
        "Try logging out and back in to refresh your guild list",
      ],
    },
    {
      icon: Database,
      title: "Dashboard shows all zeros",
      tips: [
        "The bot needs to be running to sync data — start it from the Bots tab",
        "Wait for the initial sync to complete (watch the logs)",
        "If the bot was just started, the sync may take a moment",
      ],
    },
    {
      icon: Terminal,
      title: "Port conflicts",
      tips: [
        "The web app runs on port 4005",
        "If that port is in use, run:",
      ],
      code: "lsof -ti:4005 | xargs kill -9",
    },
  ];

  return (
    <Section icon={Wrench} title="8. Troubleshooting">
      <div className="space-y-4">
        {issues.map((issue) => (
          <div key={issue.title} className="rounded-lg border border-border bg-surface-hover/50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <issue.icon className="w-4 h-4 text-yellow" />
              <h4 className="text-sm font-semibold text-text-primary">{issue.title}</h4>
            </div>
            <ul className="space-y-1">
              {issue.tips.map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-sm text-text-secondary">
                  <ChevronRight className="w-3.5 h-3.5 text-text-muted flex-shrink-0 mt-0.5" />
                  {tip}
                </li>
              ))}
              {issue.code && (
                <CodeBlock code={issue.code} />
              )}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}

function DevelopmentSection() {
  return (
    <Section icon={Code2} title="9. Development">
      <CodeBlock code={`# Start the web dashboard
npm run dev

# Start the bot (dev mode, auto-restart on changes)
npm run bot:dev

# Push database schema changes
npm run db:push

# Open Drizzle Studio (DB GUI)
npm run db:studio`} />
      <div className="flex items-start gap-3 p-4 rounded-lg bg-surface-hover border border-border">
        <Database className="w-5 h-5 text-text-muted flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="text-sm font-semibold text-text-primary mb-0.5">Database</h4>
          <p className="text-xs text-text-secondary leading-relaxed">
            Stored at <InlineCode>./data/discord-assistant.db</InlineCode> using SQLite with WAL mode for concurrent reads.
          </p>
        </div>
      </div>
    </Section>
  );
}

/* ─── Main page ─── */

export default function DocsPage() {
  return (
    <div className="flex flex-col gap-6 pb-12">
      <PageHeader
        title="Documentation"
        description="Everything you need to set up and run your Discord Assistant"
      />

      {/* Quick-nav pills */}
      <div className="flex flex-wrap gap-2">
        {[
          "Prerequisites",
          "Creating Your App",
          "Configuring",
          "Inviting the Bot",
          "Server Picker",
          "Features",
          "Starting the Bot",
          "Troubleshooting",
          "Development",
        ].map((label, i) => (
          <a
            key={label}
            href={`#section-${i + 1}`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-surface-hover text-text-secondary hover:bg-surface-active hover:text-text-primary border border-border transition-colors"
          >
            <span className="w-4 h-4 rounded-full bg-blurple/20 text-blurple text-[10px] font-bold flex items-center justify-center">
              {i + 1}
            </span>
            {label}
          </a>
        ))}
      </div>

      <div className="space-y-5" id="sections">
        <div id="section-1"><PrerequisitesSection /></div>
        <div id="section-2"><CreateAppSection /></div>
        <div id="section-3"><ConfigureSection /></div>
        <div id="section-4"><InviteSection /></div>
        <div id="section-5"><SelectServerSection /></div>
        <div id="section-6"><FeaturesSection /></div>
        <div id="section-7"><StartBotSection /></div>
        <div id="section-8"><TroubleshootingSection /></div>
        <div id="section-9"><DevelopmentSection /></div>
      </div>

      {/* Footer */}
      <div className="mt-4 p-6 rounded-xl bg-gradient-to-br from-blurple/10 to-fuchsia/5 border border-border text-center">
        <h3 className="text-lg font-bold text-text-primary mb-2">Need more help?</h3>
        <p className="text-sm text-text-secondary mb-4 max-w-md mx-auto leading-relaxed">
          Check the official documentation for the underlying libraries and frameworks.
        </p>
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <a
            href="https://discordjs.guide/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blurple text-white text-sm font-medium hover:bg-blurple-hover transition-colors"
          >
            Discord.js Guide
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href="https://next-auth.js.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-active text-text-primary text-sm font-medium hover:bg-border transition-colors"
          >
            NextAuth.js Docs
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
