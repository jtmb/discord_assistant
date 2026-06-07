"use client";

import { useState, useEffect } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Tabs } from "@/components/ui/Tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/shared/DataTable";
import { StatCard } from "@/components/shared/StatCard";
import { formatNumber } from "@/lib/utils";
import {
  Gamepad2, Joystick, Trash2, HelpCircle, Coins, ShoppingCart,
  BarChart3, Plus, Play, Pause,
} from "lucide-react";

interface GameInfo {
  name: string;
  desc: string;
  players: number;
  enabled: boolean;
}

export default function GamesPage() {
  const [tab, setTab] = useState("overview");

  const tabs = [
    { id: "overview", label: "Overview", icon: <Gamepad2 className="w-4 h-4" /> },
    { id: "trivia", label: "Trivia", icon: <HelpCircle className="w-4 h-4" /> },
    { id: "economy", label: "Economy", icon: <Coins className="w-4 h-4" /> },
  ];

  return (
    <div>
      <PageHeader title="Games & Fun" description="Manage server games, trivia, and economy systems" />
      <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} className="mb-6" />

      {tab === "overview" && <GamesOverview />}
      {tab === "trivia" && <TriviaManager />}
      {tab === "economy" && <EconomyDashboard />}
    </div>
  );
}

function GamesOverview() {
  const [games, setGames] = useState<GameInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const safeJson = async (r: Response) => {
      const text = await r.text();
      if (!text) return {};
      try { return JSON.parse(text); } catch { return {}; }
    };
    fetch("/api/games")
      .then(safeJson)
      .then((data) => { if (!cancelled) setGames(data.games || []); })
      .catch(console.error)
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const defaultGames: GameInfo[] = [
    { name: "Trivia", desc: "AI-powered trivia games with categories and difficulty levels", players: 0, enabled: false },
    { name: "Economy", desc: "Virtual economy with currency, shop, and transactions", players: 0, enabled: false },
    { name: "Wordle", desc: "Daily word guessing game in chat", players: 0, enabled: false },
    { name: "Hangman", desc: "Classic hangman word guessing game", players: 0, enabled: false },
  ];

  const displayGames = games.length > 0 ? games : defaultGames;

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {displayGames.map((game) => (
          <Card key={game.name} className="hover:border-blurple/50 transition-colors">
            <CardContent className="py-5">
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-sm font-semibold text-text-primary">{game.name}</h3>
                <Switch checked={game.enabled} onCheckedChange={() => {}} />
              </div>
              <p className="text-xs text-text-secondary mb-3">{game.desc}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-text-muted">{formatNumber(game.players)} players</span>
                <Button variant="ghost" size="sm">Configure</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function TriviaManager() {
  const [questions, setQuestions] = useState<TriviaQuestion[]>([
    { id: 1, question: "What is the capital of France?", answer: "Paris", difficulty: "easy", category: "Geography" },
    { id: 2, question: "How many planets are in our solar system?", answer: "8", difficulty: "easy", category: "Science" },
    { id: 3, question: "Who painted the Mona Lisa?", answer: "Leonardo da Vinci", difficulty: "medium", category: "Art" },
    { id: 4, question: "What year did World War II end?", answer: "1945", difficulty: "medium", category: "History" },
  ]);

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard title="Total Questions" value={questions.length} icon={<HelpCircle className="w-5 h-5 text-blurple" />} />
        <StatCard title="Games Played" value={247} icon={<Play className="w-5 h-5 text-green" />} />
        <StatCard title="Avg Score" value="67%" icon={<BarChart3 className="w-5 h-5 text-yellow" />} />
        <StatCard title="Categories" value={8} icon={<Joystick className="w-5 h-5 text-fuchsia" />} />
      </div>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Question Bank
            <Button variant="primary" size="sm"><Plus className="w-4 h-4" /> Add Question</Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "question", header: "Question", render: (q: TriviaQuestion) => <span className="text-sm text-text-primary max-w-[300px] block truncate">{q.question}</span> },
              { key: "answer", header: "Answer", render: (q: TriviaQuestion) => <span className="font-mono text-sm text-text-secondary">{q.answer}</span> },
              {
                key: "difficulty", header: "Difficulty",
                render: (q: TriviaQuestion) => (
                  <Badge variant={q.difficulty === "easy" ? "success" : q.difficulty === "medium" ? "warning" : "danger"}>
                    {q.difficulty}
                  </Badge>
                ),
              },
              { key: "category", header: "Category", render: (q: TriviaQuestion) => <span className="text-sm text-text-secondary">{q.category}</span> },
              {
                key: "actions", header: "",
                render: () => (
                  <Button variant="ghost" size="sm"><Trash2 className="w-3.5 h-3.5 text-red" /></Button>
                ),
              },
            ]}
            data={questions}
            keyField="id"
            pageSize={10}
          />
        </CardContent>
      </Card>
    </div>
  );
}

function EconomyDashboard() {
  const transactions = [
    { id: 1, username: "Alice", type: "earn", amount: 500, reason: "Daily bonus", date: "2025-07-15" },
    { id: 2, username: "Bob", type: "spend", amount: 200, reason: "Shop purchase: role color", date: "2025-07-15" },
    { id: 3, username: "Alice", type: "transfer", amount: 300, reason: "Sent to Charlie", date: "2025-07-14" },
    { id: 4, username: "Charlie", type: "earn", amount: 1000, reason: "Trivia winner", date: "2025-07-14" },
  ];

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        <StatCard title="Total in Circulation" value={formatNumber(1250000)} icon={<Coins className="w-5 h-5 text-yellow" />} />
        <StatCard title="Avg Balance" value={formatNumber(2840)} icon={<Coins className="w-5 h-5 text-blurple" />} />
        <StatCard title="Shop Items" value={24} icon={<ShoppingCart className="w-5 h-5 text-green" />} />
      </div>

      <Card>
        <CardHeader><CardTitle>Recent Transactions</CardTitle></CardHeader>
        <CardContent>
          <DataTable
            columns={[
              { key: "username", header: "Member", render: (t: typeof transactions[0]) => <span className="text-sm text-text-primary">{t.username}</span> },
              {
                key: "type", header: "Type",
                render: (t: typeof transactions[0]) => (
                  <Badge variant={t.type === "earn" ? "success" : t.type === "spend" ? "danger" : "default"}>
                    {t.type}
                  </Badge>
                ),
              },
              {
                key: "amount", header: "Amount",
                render: (t: typeof transactions[0]) => (
                  <span className={`font-mono text-sm ${t.type === "earn" ? "text-green" : t.type === "spend" ? "text-red" : "text-text-secondary"}`}>
                    {t.type === "earn" ? "+" : "-"}{formatNumber(t.amount)} 🪙
                  </span>
                ),
              },
              { key: "reason", header: "Reason", render: (t: typeof transactions[0]) => <span className="text-sm text-text-secondary">{t.reason}</span> },
              { key: "date", header: "Date", render: (t: typeof transactions[0]) => <span className="text-sm text-text-muted">{t.date}</span> },
            ]}
            data={transactions}
            keyField="id"
            pageSize={10}
          />
        </CardContent>
      </Card>
    </div>
  );
}
