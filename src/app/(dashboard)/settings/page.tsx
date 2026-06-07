"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import { toast } from "sonner";
import { Save, RotateCcw, Settings2, Shield, MessageSquare, Zap, Mic2, Gamepad2, Brain, BellRing, Palette, Database, Terminal } from "lucide-react";
import { BotPanel } from "@/components/settings/BotPanel";

interface Setting {
  key: string;
  value: string;
  type: string;
  isModified: boolean;
}

type SettingsRecord = Record<string, string>;

export default function SettingsPage() {
  const [tab, setTab] = useState("general");
  const [settings, setSettings] = useState<SettingsRecord>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const safeJson = async (r: Response) => {
    const text = await r.text();
    if (!text) return {};
    try { return JSON.parse(text); } catch { return {}; }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings/guild")
      .then(safeJson)
      .then((data) => { if (!cancelled) setSettings(data.settings || {}); })
      .catch(() => { if (!cancelled) toast.error("Failed to load settings"); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const updateSetting = (key: string, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings/guild", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      if (res.ok) {
        toast.success("Settings saved successfully");
      } else {
        toast.error("Failed to save settings");
      }
    } catch {
      toast.error("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  const get = (key: string, fallback = ""): string => settings[key] ?? fallback;
  const getBool = (key: string): boolean => get(key) === "true";

  const tabs = [
    { id: "general", label: "General", icon: <Settings2 className="w-4 h-4" /> },
    { id: "bots", label: "Bots", icon: <Terminal className="w-4 h-4" /> },
    { id: "moderation", label: "Moderation", icon: <Shield className="w-4 h-4" /> },
    { id: "logging", label: "Logging", icon: <BellRing className="w-4 h-4" /> },
    { id: "xp", label: "XP & Levels", icon: <Zap className="w-4 h-4" /> },
    { id: "voice", label: "Voice", icon: <Mic2 className="w-4 h-4" /> },
    { id: "games", label: "Games", icon: <Gamepad2 className="w-4 h-4" /> },
    { id: "ai", label: "AI", icon: <Brain className="w-4 h-4" /> },
    { id: "personalization", label: "Personalization", icon: <Palette className="w-4 h-4" /> },
    { id: "messages", label: "Messages", icon: <MessageSquare className="w-4 h-4" /> },
  ];

  return (
    <div>
      <PageHeader title="Settings" description="Configure all features of your Discord Server Assistant">
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => toast.info("Settings reset to defaults")}>
            <RotateCcw className="w-4 h-4" /> Reset
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={saving}>
            <Save className="w-4 h-4" /> {saving ? "Saving..." : "Save All"}
          </Button>
        </div>
      </PageHeader>

      <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} className="mb-6" />

      {tab === "general" && (
        <SettingsGroup title="General Settings">
          <SettingItem label="Server Name" value={get("general.server_name")}>
            <Input value={get("general.server_name")} onChange={(e) => updateSetting("general.server_name", e.target.value)} placeholder="My Discord Server" className="w-64" />
          </SettingItem>
          <SettingItem label="Timezone" value={get("general.timezone", "UTC")}>
            <Select options={["UTC", "US/Eastern", "US/Pacific", "Europe/London", "Europe/Berlin", "Asia/Tokyo"].map((t) => ({ label: t, value: t }))} value={get("general.timezone", "UTC")} onChange={(v) => updateSetting("general.timezone", v)} className="w-48" />
          </SettingItem>
          <SettingItem label="Command Prefix" value={get("commands.prefix", "!")}>
            <Input value={get("commands.prefix", "!")} onChange={(e) => updateSetting("commands.prefix", e.target.value)} className="w-24" />
          </SettingItem>
          <SettingItem label="Dashboard Access Role" value={get("dashboard.access_role", "")}>
            <Input value={get("dashboard.access_role", "")} onChange={(e) => updateSetting("dashboard.access_role", e.target.value)} placeholder="Role ID" className="w-48" />
          </SettingItem>
        </SettingsGroup>
      )}

      {tab === "bots" && (
        <>
          <SettingsGroup title="Bot Configuration">
            <SettingItem label="Discord Bot Token" value="••••••••">
              <Input type="password" value={get("discord.bot_token", "")} onChange={(e) => updateSetting("discord.bot_token", e.target.value)} placeholder="Bot token from Discord Developer Portal" className="w-80" />
            </SettingItem>
            <SettingItem label="Client ID" value={get("discord.client_id", "")}>
              <Input value={get("discord.client_id", "")} onChange={(e) => updateSetting("discord.client_id", e.target.value)} placeholder="Discord App Client ID" className="w-64" />
            </SettingItem>
            <SettingItem label="Guild ID (Server ID)" value={get("discord.guild_id", "")}>
              <Input value={get("discord.guild_id", "")} onChange={(e) => updateSetting("discord.guild_id", e.target.value)} placeholder="Discord Server ID" className="w-64" />
            </SettingItem>
            <SettingItem label="Bot Status" value={get("bot.status", "online")}>
              <Select options={["online", "idle", "dnd", "invisible"].map((s) => ({ label: s, value: s }))} value={get("bot.status", "online")} onChange={(v) => updateSetting("bot.status", v)} className="w-32" />
            </SettingItem>
            <SettingItem label="Activity Type" value={get("bot.activity_type", "watching")}>
              <Select options={["playing", "watching", "listening", "competing"].map((a) => ({ label: a, value: a }))} value={get("bot.activity_type", "watching")} onChange={(v) => updateSetting("bot.activity_type", v)} className="w-40" />
            </SettingItem>
            <SettingItem label="Activity Text" value={get("bot.activity_text", "")}>
              <Input value={get("bot.activity_text", "")} onChange={(e) => updateSetting("bot.activity_text", e.target.value)} placeholder="e.g., your server" className="w-64" />
            </SettingItem>
          </SettingsGroup>
          <div className="mt-5" />
          <BotPanel />
        </>
      )}

      {tab === "moderation" && (
        <SettingsGroup title="Moderation Settings">
          {[
            ["moderation.log_channel", "Log Channel ID", "", "text"],
            ["moderation.warn_limit", "Warn Before Auto-Ban", "5", "number"],
            ["moderation.mute_role", "Mute Role ID", "", "text"],
            ["automod.spam.enabled", "Spam Detection", "true", "toggle"],
            ["automod.spam.rate", "Spam Rate (msg/min)", "5", "number"],
            ["automod.links.enabled", "Link Filter", "false", "toggle"],
            ["automod.links.whitelist", "Link Whitelist", "", "text"],
            ["automod.mentions.enabled", "Mention Spam Protection", "true", "toggle"],
            ["automod.mentions.max", "Max Mentions/Message", "10", "number"],
            ["moderation.raid_protection", "Raid Protection", "true", "toggle"],
            ["moderation.raid_threshold", "Raid Join Threshold", "10", "number"],
            ["moderation.appeals", "Allow Ban Appeals", "false", "toggle"],
            ["moderation.audit_log_cache", "Audit Log Cache (min)", "60", "number"],
          ].map(([key, label, fallback, type]) => (
            <SettingsRow key={key} label={label as string} value={get(key, fallback as string)} type={type as string} onChange={(v) => updateSetting(key, v)} />
          ))}
        </SettingsGroup>
      )}

      {tab === "logging" && (
        <SettingsGroup title="Logging Settings">
          {[
            ["logging.message_deleted", "Log Deleted Messages", "true", "toggle"],
            ["logging.message_edited", "Log Edited Messages", "true", "toggle"],
            ["logging.member_joined", "Log Member Joins", "true", "toggle"],
            ["logging.member_left", "Log Member Leaves", "true", "toggle"],
            ["logging.voice_sessions", "Log Voice Sessions", "false", "toggle"],
            ["logging.moderation_actions", "Log Mod Actions", "true", "toggle"],
            ["logging.settings_changes", "Log Settings Changes", "true", "toggle"],
            ["logging.webhook_url", "Webhook URL", "", "text"],
            ["logging.channel", "Log Channel ID", "", "text"],
          ].map(([key, label, fallback, type]) => (
            <SettingsRow key={key} label={label as string} value={get(key, fallback as string)} type={type as string} onChange={(v) => updateSetting(key, v)} />
          ))}
        </SettingsGroup>
      )}

      {tab === "xp" && (
        <SettingsGroup title="XP & Leveling Settings">
          {[
            ["xp.enabled", "Enable XP System", "true", "toggle"],
            ["xp.xp_per_message", "XP Per Message", "15", "number"],
            ["xp.xp_timeout", "XP Cooldown (seconds)", "60", "number"],
            ["xp.level_up_channel", "Level-Up Channel ID", "", "text"],
            ["xp.level_up_message", "Level-Up Message", "true", "toggle"],
            ["xp.excluded_channels", "Excluded Channels", "", "text"],
            ["xp.excluded_roles", "Excluded Roles", "", "number"],
          ].map(([key, label, fallback, type]) => (
            <SettingsRow key={key} label={label as string} value={get(key, fallback as string)} type={type as string} onChange={(v) => updateSetting(key, v)} />
          ))}
        </SettingsGroup>
      )}

      {tab === "voice" && (
        <SettingsGroup title="Voice Settings">
          {[
            ["voice.xp.enabled", "Voice XP", "true", "toggle"],
            ["voice.xp.per_minute", "XP Per Minute", "5", "number"],
            ["voice.xp.cooldown", "Voice XP Cooldown (s)", "300", "number"],
            ["voice.auto_disconnect", "Auto Disconnect Empty", "true", "toggle"],
            ["voice.auto_disconnect_delay", "Disconnect Delay (s)", "300", "number"],
          ].map(([key, label, fallback, type]) => (
            <SettingsRow key={key} label={label as string} value={get(key, fallback as string)} type={type as string} onChange={(v) => updateSetting(key, v)} />
          ))}
        </SettingsGroup>
      )}

      {tab === "games" && (
        <SettingsGroup title="Game Settings">
          {[
            ["games.trivia.enabled", "Trivia", "true", "toggle"],
            ["games.economy.enabled", "Economy System", "true", "toggle"],
            ["games.economy.currency_name", "Currency Name", "Coins", "text"],
            ["games.economy.currency_symbol", "Currency Symbol", "🪙", "text"],
            ["games.economy.daily_bonus", "Daily Bonus", "100", "number"],
            ["games.economy.daily_streak_bonus", "Streak Multiplier", "1.5", "number"],
          ].map(([key, label, fallback, type]) => (
            <SettingsRow key={key} label={label as string} value={get(key, fallback as string)} type={type as string} onChange={(v) => updateSetting(key, v)} />
          ))}
        </SettingsGroup>
      )}

      {tab === "ai" && (
        <SettingsGroup title="AI Settings">
          {[
            ["ai.provider", "AI Provider", "openai", "select:openai,lmstudio,custom"],
            ["ai.model", "Model", "gpt-4o", "text"],
            ["ai.openai.api_key", "OpenAI API Key", "", "password"],
            ["ai.openai.endpoint", "OpenAI Endpoint", "https://api.openai.com/v1", "text"],
            ["ai.lmstudio.endpoint", "LM Studio Endpoint", "http://localhost:1234/v1", "text"],
            ["ai.custom.endpoint", "Custom Endpoint", "", "text"],
            ["ai.custom.api_key", "Custom API Key", "", "password"],
            ["ai.chatbot.enabled", "AI Chatbot (@mention)", "true", "toggle"],
            ["ai.moderation.enabled", "AI Moderation", "false", "toggle"],
            ["ai.summarizer.enabled", "AI Summarizer", "true", "toggle"],
            ["ai.sentiment.enabled", "Sentiment Analysis", "false", "toggle"],
            ["ai.max_tokens", "Max Tokens/Response", "1024", "number"],
            ["ai.temperature", "Temperature (0-2)", "0.7", "number"],
          ].map(([key, label, fallback, type]) => (
            <SettingsRow key={key} label={label as string} value={get(key, fallback as string)} type={type as string} onChange={(v) => updateSetting(key, v)} />
          ))}
        </SettingsGroup>
      )}

      {tab === "personalization" && (
        <SettingsGroup title="Personalization Settings">
          {[
            ["personalization.embed_color", "Embed Color (hex)", "#5865F2", "text"],
            ["personalization.welcome_message", "Welcome Message", "Welcome to the server, {user}!", "text"],
            ["personalization.leave_message", "Leave Message", "{user} has left the server.", "text"],
            ["personalization.level_up_emoji", "Level Up Emoji", "🎉", "text"],
            ["personalization.custom_footer", "Custom Footer", "", "text"],
          ].map(([key, label, fallback, type]) => (
            <SettingsRow key={key} label={label as string} value={get(key, fallback as string)} type={type as string} onChange={(v) => updateSetting(key, v)} />
          ))}
        </SettingsGroup>
      )}

      {tab === "messages" && (
        <SettingsGroup title="Message Settings">
          {[
            ["messages.auto_delete.enabled", "Auto-Delete Messages", "false", "toggle"],
            ["messages.auto_delete.delay", "Auto-Delete Delay (seconds)", "60", "number"],
            ["messages.welcome_dm", "Welcome DM", "true", "toggle"],
            ["messages.goodbye_dm", "Goodbye DM", "false", "toggle"],
            ["messages.command_dm_only", "DM Commands Only", "false", "toggle"],
          ].map(([key, label, fallback, type]) => (
            <SettingsRow key={key} label={label as string} value={get(key, fallback as string)} type={type as string} onChange={(v) => updateSetting(key, v)} />
          ))}
        </SettingsGroup>
      )}

    </div>
  );
}

function SettingsGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="divide-y divide-[#3F4148]">
          {children}
        </div>
      </CardContent>
    </Card>
  );
}

function SettingItem({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <div className="py-4 first:pt-0 last:pb-0">
      {children}
    </div>
  );
}

function SettingsRow({
  label, value, type, onChange,
}: {
  label: string;
  value: string;
  type: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
      <div>
        <p className="text-sm font-medium text-text-primary">{label}</p>
      </div>
      <div className="flex items-center gap-2">
        {type === "toggle" && (
          <Switch checked={value === "true"} onCheckedChange={(checked) => onChange(checked ? "true" : "false")} />
        )}
        {type === "text" && (
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-64 text-sm"
          />
        )}
        {type === "password" && (
          <Input
            type="password"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-64 text-sm"
          />
        )}
        {type === "number" && (
          <Input
            type="number"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-24 text-sm"
          />
        )}
        {(type === "select" || type.startsWith("select:")) && (
          <Select
            options={(type.startsWith("select:") ? type.slice(7).split(",") : ["option1", "option2"]).map((o) => ({ label: o, value: o }))}
            value={value}
            onChange={onChange}
            className="w-48"
          />
        )}
      </div>
    </div>
  );
}
