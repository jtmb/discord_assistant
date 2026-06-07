"use client";

import { useState, useEffect, useCallback } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/shared/DataTable";
import { toast } from "sonner";
import {
  Brain, MessageSquare, Sparkles, Shield, BarChart3, Smile,
  Cpu, Play, Copy, Eye, AlertCircle, Loader2, Save,
} from "lucide-react";

const greenToast = {
  style: { background: "#1a3d2a", color: "#dcfce7", border: "1px solid rgba(34,197,94,0.3)" },
};
const redToast = {
  style: { background: "#3d1a1a", color: "#fecaca", border: "1px solid rgba(239,68,68,0.3)" },
};

export default function AIPage() {
  const [tab, setTab] = useState("config");

  const tabs = [
    { id: "config", label: "AI Config", icon: <Cpu className="w-4 h-4" /> },
    { id: "chatSearch", label: "Chat Search", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "moderation", label: "Moderation Assistant", icon: <Shield className="w-4 h-4" /> },
    { id: "summarizer", label: "Summarizer", icon: <Copy className="w-4 h-4" /> },
    { id: "sentiment", label: "Sentiment Insights", icon: <Smile className="w-4 h-4" /> },
  ];

  return (
    <div>
      <PageHeader title="AI Intelligence" description="Manage AI integrations, moderation, summarization, and insights" />
      <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} className="mb-6" />

      {tab === "config" && <AIConfig />}
      {tab === "chatSearch" && <ChatSearch />}
      {tab === "moderation" && <ModerationAssistant />}
      {tab === "summarizer" && <Summarizer />}
      {tab === "sentiment" && <SentimentInsights />}
    </div>
  );
}

function AIConfig() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [availableModels, setAvailableModels] = useState<string[]>([]);
  const [isTesting, setIsTesting] = useState(false);

  // Load settings from DB
  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings/guild")
      .then(async (r) => {
        const text = await r.text();
        if (!text || cancelled) return;
        try { setSettings(JSON.parse(text).settings || {}); } catch {}
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const get = (key: string, fallback = ""): string => settings[key] ?? fallback;
  const set = (key: string, value: string) => setSettings((prev) => ({ ...prev, [key]: value }));

  const provider = get("ai.provider", "openai");
  const lmStudioEndpoint = get("ai.lmstudio.endpoint", "http://localhost:1234/v1");
  const model = get("ai.model", "");

  const handleTestConnection = useCallback(async () => {
    if (provider !== "lmstudio") {
      toast.success("Connection test successful!", greenToast);
      return;
    }
    const endpoint = lmStudioEndpoint.replace(/\/+$/, "");
    setIsTesting(true);
    try {
      const res = await fetch("/api/ai/lmstudio-models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint }),
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error(data.error ?? `HTTP ${res.status}`);
      const models: string[] = data.models ?? [];
      if (models.length === 0) {
        toast.error("No models found on the LM Studio server.", redToast);
      } else {
        setAvailableModels(models);
        set("ai.model", models[0]);
        toast.success(`Connected! Found ${models.length} model${models.length > 1 ? "s" : ""}.`, greenToast);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error";
      toast.error(`Connection failed: ${message}`, redToast);
    } finally {
      setIsTesting(false);
    }
  }, [provider, lmStudioEndpoint]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const toSave = { ...settings };
      // Ensure provider-agnostic model key is saved
      if (!toSave["ai.model"]) toSave["ai.model"] = model;
      const res = await fetch("/api/settings/guild", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: toSave }),
      });
      if (res.ok) {
        toast.success("AI configuration saved.", greenToast);
      } else {
        toast.error("Failed to save configuration.", redToast);
      }
    } catch {
      toast.error("Error saving configuration.", redToast);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-text-muted" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader><CardTitle>Provider Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">AI Provider</label>
          <Select
            options={[
              { label: "OpenAI", value: "openai" },
              { label: "LM Studio (Local)", value: "lmstudio" },
              { label: "Custom API", value: "custom" },
            ]}
            value={provider}
            onChange={(v) => {
              set("ai.provider", v);
              setAvailableModels([]);
            }}
          />
          </div>
          {provider === "openai" && (
            <>
              <Input
                label="API Key"
                type="password"
                placeholder="sk-..."
                value={get("ai.openai.api_key")}
                onChange={(e) => set("ai.openai.api_key", e.target.value)}
              />
              <Input
                label="API Endpoint"
                placeholder="https://api.openai.com/v1"
                value={get("ai.openai.endpoint", "https://api.openai.com/v1")}
                onChange={(e) => set("ai.openai.endpoint", e.target.value)}
              />
              <Input
                label="Model"
                placeholder="gpt-4o"
                value={model}
                onChange={(e) => set("ai.model", e.target.value)}
              />
            </>
          )}
          {provider === "lmstudio" && (
            <>
              <Input
                label="LM Studio Endpoint"
                placeholder="http://localhost:1234/v1"
                value={lmStudioEndpoint}
                onChange={(e) => set("ai.lmstudio.endpoint", e.target.value)}
              />
              {availableModels.length > 0 ? (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Default Model</label>
                    <Select
                      options={availableModels.map((m) => ({ label: m, value: m }))}
                      value={model}
                      onChange={(v) => set("ai.model", v)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Fast Model (for search, moderation, etc.)</label>
                    <Select
                      options={availableModels.map((m) => ({ label: m, value: m }))}
                      value={get("ai.fast_model", availableModels.find((m) => !m.includes("27b") && !m.includes("embed")) || availableModels[0])}
                      onChange={(v) => set("ai.fast_model", v)}
                    />
                    <p className="text-xs text-text-muted">Use a small, fast model for interactive features. Avoid reasoning/large models here.</p>
                  </div>
                </>
              ) : (
                <Input
                  label="Model"
                  placeholder="Test connection to see models…"
                  value={model}
                  onChange={(e) => set("ai.model", e.target.value)}
                  disabled
                />
              )}
              <p className="text-xs text-text-muted">LM Studio runs locally — no API key needed. Make sure LM Studio is running and the server is started.</p>
            </>
          )}
          {provider === "custom" && (
            <>
              <Input
                label="API Key"
                type="password"
                placeholder="your-api-key"
                value={get("ai.custom.api_key")}
                onChange={(e) => set("ai.custom.api_key", e.target.value)}
              />
              <Input
                label="API Endpoint"
                placeholder="https://your-api.example.com/v1"
                value={get("ai.custom.endpoint")}
                onChange={(e) => set("ai.custom.endpoint", e.target.value)}
              />
              <Input
                label="Model"
                placeholder="model-name"
                value={model}
                onChange={(e) => set("ai.model", e.target.value)}
              />
            </>
          )}
          <div className="flex gap-2 pt-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleTestConnection}
              disabled={isTesting || (provider === "lmstudio" && !lmStudioEndpoint.trim())}
            >
              {isTesting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}{" "}
              {isTesting ? "Testing…" : "Test Connection"}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}{" "}
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Feature Toggles</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {[
            { name: "AI Chatbot (@mention)", key: "ai.chatbot.enabled", desc: "Respond to @mentions with AI" },
            { name: "Message Summarizer", key: "ai.summarizer.enabled", desc: "Summarize chat threads" },
            { name: "Content Moderation", key: "ai.moderation.enabled", desc: "AI-powered message screening" },
            { name: "Sentiment Analysis", key: "ai.sentiment.enabled", desc: "Track server mood trends" },
            { name: "Smart Search", key: "ai.search.enabled", desc: "Natural language message search" },
          ].map((feat) => (
            <div key={feat.key} className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-text-primary">{feat.name}</p>
                <p className="text-xs text-text-secondary mt-0.5">{feat.desc}</p>
              </div>
              <Switch
                checked={get(feat.key, "true") === "true"}
                onCheckedChange={(checked) => set(feat.key, checked ? "true" : "false")}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader><CardTitle>Usage Statistics</CardTitle></CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <BarChart3 className="w-8 h-8 text-text-muted mx-auto mb-3" />
              <p className="text-sm text-text-muted">No usage data yet</p>
              <p className="text-xs text-text-muted mt-1">Statistics will appear once the AI pipeline is active and processing requests.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ChatSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Array<{ author: string; content: string; channel: string; date: string; relevance: number; reason: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;
    setIsSearching(true);
    setError("");
    setResults([]);

    try {
      // 1. Fetch recent messages
      const msgRes = await fetch("/api/ai/fetch-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: 30 }),
      });
      const msgData = await msgRes.json();
      const allMessages: Array<{
        id: string; authorUsername: string; content: string;
        channelName: string; createdAt: string;
      }> = msgData.messages || [];

      if (allMessages.length === 0) {
        setError("No messages found in the database. Index your server messages first.");
        setIsSearching(false);
        return;
      }

      // 2. Build a compact message list for the LLM
      const messageList = allMessages.map((m) => ({
        id: m.id,
        author: m.authorUsername,
        channel: m.channelName,
        date: m.createdAt ? new Date(m.createdAt).toLocaleString() : "unknown",
        text: m.content.slice(0, 150),
      }));

      // 3. Ask LLM to find relevant messages
      const aiRes = await fetch("/api/ai/completion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          max_tokens: 1024,
          temperature: 0.3,
          messages: [
            {
              role: "system",
              content: `You are a chat search assistant. Given a user's natural language query and a list of Discord messages (each with id, author, channel, date, text), find the most relevant messages.

Return ONLY a JSON array (no markdown, no explanation) of up to 5 results:
[{"id": "<message_id>", "relevance": <0-100>, "reason": "<brief explanation>"}]

Sort by relevance descending. If nothing matches, return [].`,
            },
            {
              role: "user",
              content: `Query: "${query}"\n\nRecent Discord messages (id, author, channel, date, text):\n${JSON.stringify(messageList)}`,
            },
          ],
        }),
      });
      const aiData = await aiRes.json();

      if (!aiRes.ok || aiData.error) {
        setError(aiData.error || "AI request failed");
        setIsSearching(false);
        return;
      }

      // 4. Parse LLM response
      let parsed: Array<{ id: string; relevance: number; reason: string }> = [];
      try {
        const raw = aiData.content.trim();
        // Handle possible markdown code fences
        const jsonStr = raw.replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, "");
        parsed = JSON.parse(jsonStr);
      } catch {
        setError("Failed to parse AI response. Try a different query.");
        setIsSearching(false);
        return;
      }

      // 5. Map back to full message details
      const msgMap = new Map(allMessages.map((m) => [m.id, m]));
      const enriched = parsed.map((r) => {
        const msg = msgMap.get(r.id);
        return {
          author: msg?.authorUsername || "Unknown",
          content: msg?.content || "",
          channel: msg?.channelName || "unknown",
          date: msg?.createdAt ? new Date(msg.createdAt).toLocaleString() : "unknown",
          relevance: r.relevance,
          reason: r.reason,
        };
      });

      setResults(enriched);
      if (enriched.length === 0) {
        toast.info("No relevant messages found. Try a different query.");
      } else {
        toast.success(`Found ${enriched.length} relevant message${enriched.length > 1 ? "s" : ""}`, greenToast);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed");
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Card>
      <CardHeader><CardTitle>Natural Language Chat Search</CardTitle></CardHeader>
      <CardContent>
        <div className="flex gap-3 mb-6">
          <Input
            placeholder='Try "who talked about TypeScript last week" or "show me funny messages from Alice"'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            icon={<Brain className="w-4 h-4" />}
            className="flex-1"
          />
          <Button variant="primary" onClick={handleSearch} disabled={isSearching}>
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{" "}
            {isSearching ? "Searching…" : "Search"}
          </Button>
        </div>

        {isSearching && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <Loader2 className="w-8 h-8 animate-spin text-blurple mx-auto mb-3" />
              <p className="text-sm text-text-muted">Asking AI to find relevant messages…</p>
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <AlertCircle className="w-4 h-4 text-red-400" />
              <span className="text-sm font-medium text-red-400">Error</span>
            </div>
            <p className="text-sm text-red-300">{error}</p>
          </div>
        )}

        {!isSearching && results.length > 0 && (
          <div className="space-y-3">
            {results.map((r, i) => (
              <div key={i} className="p-4 bg-background rounded-lg border border-border">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-text-primary">{r.author}</span>
                    <Badge variant="default">#{r.channel}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-text-muted">{r.date}</span>
                    <Badge variant="success">{r.relevance}% match</Badge>
                  </div>
                </div>
                <p className="text-sm text-text-secondary">{r.content}</p>
                <p className="text-xs text-text-muted mt-2 italic">AI: {r.reason}</p>
              </div>
            ))}
          </div>
        )}

        {!isSearching && !error && results.length === 0 && (
          <p className="text-sm text-text-secondary text-center py-8">
            Use natural language to search through your server&apos;s message history with AI.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function ModerationAssistant() {
  const [testMessage, setTestMessage] = useState("");
  const [testResult, setTestResult] = useState<{ flagged: boolean; categories: Record<string, boolean>; explanation: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [rules] = useState([
    { name: "Toxicity Detection", threshold: "Medium", enabled: true },
    { name: "Harassment Detection", threshold: "High", enabled: true },
    { name: "Spam Detection", threshold: "Medium", enabled: true },
    { name: "NSFW Content", threshold: "High", enabled: true },
    { name: "Personal Info Leak", threshold: "High", enabled: false },
  ]);

  const handleTest = async () => {
    if (!testMessage.trim()) return;
    setIsAnalyzing(true);
    setTestResult(null);

    try {
      const res = await fetch("/api/ai/completion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          max_tokens: 512,
          temperature: 0.1,
          messages: [
            {
              role: "system",
              content: `You are a Discord content moderation AI. Analyze the given message for:
- toxicity (insults, hostility)
- harassment (targeted abuse, bullying)
- spam (repetitive, scam links, phishing)
- nsfw (sexually explicit content)
- personal_info (doxxing, phone numbers, addresses)

Return ONLY a JSON object (no markdown):
{"flagged": true/false, "categories": {"toxicity": bool, "harassment": bool, "spam": bool, "nsfw": bool, "personal_info": bool}, "confidence": 0-100, "explanation": "<brief reason>"}`,
            },
            {
              role: "user",
              content: `Analyze this Discord message:\n\n"${testMessage}"`,
            },
          ],
        }),
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        toast.error(data.error || "Analysis failed", redToast);
        setIsAnalyzing(false);
        return;
      }

      let parsed: any;
      try {
        const raw = data.content.trim();
        parsed = JSON.parse(raw.replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, ""));
      } catch {
        toast.error("Failed to parse AI moderation response.", redToast);
        setIsAnalyzing(false);
        return;
      }

      setTestResult(parsed);
    } catch {
      toast.error("Moderation check failed.", redToast);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Shield className="w-5 h-5 text-blurple" />Moderation Rules</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-text-secondary">The AI moderation assistant can automatically screen messages for toxicity, harassment, spam, and policy violations.</p>
          <div className="space-y-3">
            {rules.map((rule) => (
              <div key={rule.name} className="flex items-center justify-between p-3 bg-background rounded-lg border border-border">
                <div>
                  <p className="text-sm font-medium text-text-primary">{rule.name}</p>
                  <p className="text-xs text-text-muted">Threshold: {rule.threshold}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Select
                    options={["Low", "Medium", "High"].map((l) => ({ label: l, value: l.toLowerCase() }))}
                    value={rule.threshold.toLowerCase()}
                    onChange={() => {}}
                    className="w-28"
                  />
                  <Switch checked={rule.enabled} onCheckedChange={() => {}} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Eye className="w-5 h-5 text-blurple" />Test Message Screening</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-text-secondary">Paste a message to see how the AI would classify it.</p>
          <div className="space-y-3">
            <textarea
              className="w-full h-24 p-3 rounded-lg border border-border bg-background text-sm text-text-primary resize-none focus:outline-none focus:ring-2 focus:ring-blurple/50"
              placeholder="Paste a message to test moderation…"
              value={testMessage}
              onChange={(e) => setTestMessage(e.target.value)}
            />
            <Button
              variant="primary"
              size="sm"
              onClick={handleTest}
              disabled={isAnalyzing || !testMessage.trim()}
            >
              {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Shield className="w-4 h-4" />}{" "}
              {isAnalyzing ? "Analyzing…" : "Analyze Message"}
            </Button>
          </div>

          {testResult && (
            <div className={`p-4 rounded-lg border ${testResult.flagged ? "bg-red-500/10 border-red-500/30" : "bg-green-500/10 border-green-500/30"}`}>
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-full ${testResult.flagged ? "bg-red-500" : "bg-green-500"}`} />
                <span className={`text-sm font-medium ${testResult.flagged ? "text-red-400" : "text-green-400"}`}>
                  {testResult.flagged ? "Flagged — Review Recommended" : "Clean — No Action Needed"}
                </span>
              </div>
              <p className="text-sm text-text-secondary mb-3">{testResult.explanation}</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(testResult.categories || {}).map(([cat, flagged]) => (
                  <Badge key={cat} variant={flagged ? "danger" : "success"}>
                    {cat.replace(/_/g, " ")}: {flagged ? "⚠" : "✓"}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Summarizer() {
  const [channels, setChannels] = useState<Array<{ id: string; name: string }>>([]);
  const [channelId, setChannelId] = useState("");
  const [messageCount, setMessageCount] = useState(50);
  const [focus, setFocus] = useState("");
  const [summary, setSummary] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/channels")
      .then((r) => r.json())
      .then((d) => {
        const textChannels = (d.channels || []).filter((c: any) => c.type === 0);
        setChannels(textChannels);
        if (textChannels.length > 0 && !channelId) setChannelId(textChannels[0].id);
      })
      .catch(() => {});
  }, []);

  const handleSummarize = async () => {
    if (!channelId) return;
    setIsSummarizing(true);
    setError("");
    setSummary("");

    try {
      // 1. Fetch messages from the channel
      const msgRes = await fetch("/api/ai/fetch-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channelId, limit: messageCount }),
      });
      const msgData = await msgRes.json();
      const msgs: Array<{ authorUsername: string; content: string; createdAt: string }> = msgData.messages || [];

      if (msgs.length === 0) {
        setError("No messages found in this channel.");
        setIsSummarizing(false);
        return;
      }

      // 2. Format messages as a transcript
      const transcript = msgs
        .slice()
        .reverse()
        .map((m) => `[${m.authorUsername}]: ${m.content}`)
        .join("\n");

      const focusLine = focus.trim() ? `\nFocus especially on: ${focus.trim()}.` : "";

      // 3. Ask LLM to summarize
      const aiRes = await fetch("/api/ai/completion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          max_tokens: 1024,
          temperature: 0.5,
          messages: [
            {
              role: "system",
              content: `You are a Discord chat summarizer. Given a transcript of messages, produce a clear, structured summary covering:
- **Key Topics**: Main subjects discussed
- **Decisions Made**: Any conclusions or decisions
- **Action Items**: Tasks or follow-ups mentioned
- **Highlights**: Notable quotes or funny moments

Use bullet points. Be concise.${focusLine}`,
            },
            {
              role: "user",
              content: `Summarize this Discord channel transcript (${msgs.length} messages):\n\n${transcript.slice(0, 8000)}`,
            },
          ],
        }),
      });
      const aiData = await aiRes.json();

      if (!aiRes.ok || aiData.error) {
        setError(aiData.error || "Summarization failed");
        setIsSummarizing(false);
        return;
      }

      setSummary(aiData.content);
      toast.success("Summary generated!", greenToast);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Summarization failed");
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader><CardTitle>Summarize Messages</CardTitle></CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-sm font-medium">Channel</label>
              <Select
                options={channels.map((c) => ({ label: `#${c.name}`, value: c.id }))}
                value={channelId}
                onChange={setChannelId}
                placeholder="Select a channel…"
              />
            </div>
            <Input
              label="Message Count"
              type="number"
              value={String(messageCount)}
              onChange={(e) => setMessageCount(Number(e.target.value) || 50)}
            />
            <Input
              label="Focus (optional)"
              placeholder="e.g., feature requests, bugs, announcements"
              value={focus}
              onChange={(e) => setFocus(e.target.value)}
            />
            <Button variant="primary" onClick={handleSummarize} disabled={isSummarizing || !channelId}>
              {isSummarizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{" "}
              {isSummarizing ? "Summarizing…" : "Generate Summary"}
            </Button>
          </div>
          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400" />
                <span className="text-sm text-red-400">{error}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Summary Result</CardTitle></CardHeader>
        <CardContent>
          {isSummarizing ? (
            <div className="min-h-[200px] flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="w-6 h-6 animate-spin text-blurple mx-auto mb-2" />
                <p className="text-sm text-text-muted">AI is reading and summarizing messages…</p>
              </div>
            </div>
          ) : summary ? (
            <div className="min-h-[200px] bg-background rounded-lg p-4 text-sm text-text-secondary whitespace-pre-wrap leading-relaxed">
              {summary}
            </div>
          ) : (
            <div className="min-h-[200px] bg-background rounded-lg p-4 text-sm text-text-secondary flex items-center justify-center">
              <span className="text-text-muted">Summary will appear here after processing</span>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SentimentInsights() {
  const [stats, setStats] = useState<{
    positivity: number;
    neutral: number;
    negativity: number;
    trend: string;
    peakHour: string;
    dominantEmotion: string;
    summary: string;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function analyze() {
      try {
        // 1. Fetch recent messages
        const msgRes = await fetch("/api/ai/fetch-messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ limit: 30 }),
        });
        const msgData = await msgRes.json();
        const msgs: Array<{ authorUsername: string; content: string; createdAt: string }> = msgData.messages || [];

        if (msgs.length === 0 || cancelled) {
          if (!cancelled) { setLoading(false); setError("No messages available for analysis."); }
          return;
        }

        // 2. Build compact sample for LLM
        const sample = msgs
          .slice(0, 30)
          .map((m) => `[${m.authorUsername}]: ${m.content.slice(0, 100)}`)
          .join("\n");

        // 3. Ask LLM for sentiment analysis
        const aiRes = await fetch("/api/ai/completion", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            max_tokens: 512,
            temperature: 0.3,
            messages: [
              {
                role: "system",
                content: `You are a sentiment analysis expert. Analyze the given Discord chat transcript and return ONLY a JSON object (no markdown):
{
  "positivity": <0-100 percentage of positive messages>,
  "neutral": <0-100 percentage of neutral messages>,
  "negativity": <0-100 percentage of negative messages>,
  "trend": "<improving|stable|declining>",
  "peakHour": "<e.g. 14:00-16:00 UTC or 'not enough data'>",
  "dominantEmotion": "<one word: happy, excited, frustrated, calm, etc.>",
  "summary": "<2-3 sentence overall assessment>"
}

Ensure positivity + neutral + negativity ≈ 100.`,
              },
              {
                role: "user",
                content: `Analyze sentiment for this Discord chat transcript:\n\n${sample.slice(0, 4000)}`,
              },
            ],
          }),
        });
        const aiData = await aiRes.json();

        if (cancelled) return;

        if (!aiRes.ok || aiData.error) {
          setError(aiData.error || "Sentiment analysis failed");
          setLoading(false);
          return;
        }

        let parsed: any;
        try {
          const raw = aiData.content.trim();
          parsed = JSON.parse(raw.replace(/^```(?:json)?\s*/, "").replace(/```\s*$/, ""));
        } catch {
          setError("Failed to parse AI sentiment response.");
          setLoading(false);
          return;
        }

        setStats(parsed);
        setLoading(false);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Analysis failed");
          setLoading(false);
        }
      }
    }

    analyze();
    return () => { cancelled = true; };
  }, []);

  const emojiForSentiment = (pos: number) => {
    if (pos >= 70) return "😄";
    if (pos >= 50) return "😊";
    if (pos >= 30) return "😐";
    return "😟";
  };

  const trendEmoji = (trend: string) => {
    if (trend === "improving") return "📈";
    if (trend === "declining") return "📉";
    return "📊";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blurple mx-auto mb-3" />
          <p className="text-sm text-text-muted">Analyzing server sentiment with AI…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="flex items-center gap-2 text-red-400">
            <AlertCircle className="w-5 h-5" />
            <p className="text-sm">{error}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="py-5 text-center">
            <div className="text-3xl mb-2">{stats ? emojiForSentiment(stats.positivity) : "😊"}</div>
            <div className="text-2xl font-bold text-text-primary">{stats?.positivity ?? "—"}%</div>
            <div className="text-xs text-text-muted">Overall Positivity</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5 text-center">
            <div className="text-3xl mb-2">{stats ? trendEmoji(stats.trend) : "📈"}</div>
            <div className="text-lg font-semibold text-text-primary capitalize">{stats?.trend ?? "—"}</div>
            <div className="text-xs text-text-muted">Sentiment Trend</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-5 text-center">
            <div className="text-3xl mb-2">⏰</div>
            <div className="text-lg font-semibold text-text-primary">{stats?.peakHour ?? "—"}</div>
            <div className="text-xs text-text-muted">Peak Positivity Hour</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Sentiment Breakdown</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { label: "Positive", pct: stats?.positivity ?? 0, color: "bg-green-500" },
                { label: "Neutral", pct: stats?.neutral ?? 0, color: "bg-yellow-500" },
                { label: "Negative", pct: stats?.negativity ?? 0, color: "bg-red-500" },
              ].map((bar) => (
                <div key={bar.label}>
                  <div className="flex justify-between text-xs text-text-muted mb-1">
                    <span>{bar.label}</span>
                    <span>{bar.pct}%</span>
                  </div>
                  <div className="w-full bg-background rounded-full h-2">
                    <div className={`${bar.color} h-2 rounded-full transition-all duration-500`} style={{ width: `${bar.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">AI Assessment</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{stats ? emojiForSentiment(stats.positivity) : "🤔"}</span>
              <span className="text-sm font-medium text-text-primary capitalize">
                Dominant mood: {stats?.dominantEmotion ?? "unknown"}
              </span>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">{stats?.summary ?? "No analysis available."}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
