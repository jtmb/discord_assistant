"use client";

import { useState, useEffect, useRef } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { DataTable } from "@/components/shared/DataTable";
import { Tabs } from "@/components/ui/Tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { MessageSquare, Trash2, Edit3, Pin, Image, Search } from "lucide-react";
import { timeAgo, truncate } from "@/lib/utils";

interface DeletedMessage {
  id: string;
  authorUsername: string;
  channelName: string;
  content: string;
  createdAt: string;
  deletedAt: string;
}

interface EditedMessage {
  id: string;
  authorUsername: string;
  channelName: string;
  oldContent: string;
  newContent: string;
  editedAt: string;
}

interface SearchMessage {
  id: string;
  authorUsername: string;
  channelId: string;
  content: string;
  createdAt: string;
}

interface MediaMessage {
  id: string;
  authorUsername: string;
  channelId: string;
  content: string;
  attachments: string;
  createdAt: string;
}

export default function MessagesPage() {
  const [tab, setTab] = useState("deleted");
  const [deleted, setDeleted] = useState<DeletedMessage[]>([]);
  const [edited, setEdited] = useState<EditedMessage[]>([]);
  const [searchResults, setSearchResults] = useState<SearchMessage[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaMessage[]>([]);
  const [pinnedItems, setPinnedItems] = useState<SearchMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchChannel, setSearchChannel] = useState("");
  const [channels, setChannels] = useState<Array<{ id: string; name: string }>>([]);
  const abortRef = useRef<AbortController | null>(null);

  const safeJson = async (r: Response) => {
    const text = await r.text();
    if (!text) return {};
    try { return JSON.parse(text); } catch { return {}; }
  };

  // Fetch channel list once
  useEffect(() => {
    fetch("/api/channels").then(safeJson).then(data => {
      setChannels(data.channels || []);
    }).catch(() => {});
  }, []);

  // Fetch data when tab changes (and for search on submit)
  useEffect(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    async function load() {
      setLoading(true);
      try {
        const signal = controller.signal;
        if (tab === "deleted") {
          const data = await fetch("/api/messages/deleted", { signal }).then(safeJson);
          if (!signal.aborted) { setDeleted(data.messages || []); setEdited([]); }
        } else if (tab === "edited") {
          const data = await fetch("/api/messages/edited", { signal }).then(safeJson);
          if (!signal.aborted) { setEdited(data.messages || []); setDeleted([]); }
        } else if (tab === "media") {
          const data = await fetch("/api/messages/media", { signal }).then(safeJson);
          if (!signal.aborted) setMediaItems(data.messages || []);
        } else if (tab === "pinned") {
          const data = await fetch("/api/messages/pinned", { signal }).then(safeJson);
          if (!signal.aborted) setPinnedItems(data.messages || []);
        } else if (tab === "search") {
          // Don't auto-search; user must submit form
          setSearchResults([]);
        }
      } catch (err: any) {
        if (err?.name !== "AbortError") console.error(err);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [tab]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    try {
      const params = new URLSearchParams({ q: searchQuery });
      if (searchChannel) params.set("channel", searchChannel);
      const data = await fetch(`/api/messages/search?${params}`, { signal: controller.signal }).then(safeJson);
      if (!controller.signal.aborted) setSearchResults(data.messages || []);
    } catch (err: any) {
      if (err?.name !== "AbortError") console.error(err);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  };

  const tabs = [
    { id: "deleted", label: "Deleted", icon: <Trash2 className="w-4 h-4" /> },
    { id: "edited", label: "Edited", icon: <Edit3 className="w-4 h-4" /> },
    { id: "search", label: "Search", icon: <Search className="w-4 h-4" /> },
    { id: "media", label: "Media", icon: <Image className="w-4 h-4" /> },
    { id: "pinned", label: "Pinned", icon: <Pin className="w-4 h-4" /> },
  ];

  return (
    <div>
      <PageHeader title="Messages" description="Track deleted, edited, and pinned messages" />
      <Tabs tabs={tabs} activeTab={tab} onTabChange={setTab} className="mb-6" />

      {tab === "deleted" && (
        <DataTable
          columns={[
            { key: "authorUsername", header: "Author", render: (m: DeletedMessage) => <span className="text-text-primary">{m.authorUsername}</span> },
            { key: "channelName", header: "Channel", render: (m: DeletedMessage) => <Badge variant="default">#{m.channelName}</Badge> },
            { key: "content", header: "Content", render: (m: DeletedMessage) => <span className="text-sm text-text-secondary max-w-[300px] truncate block">{truncate(m.content, 80)}</span> },
            { key: "createdAt", header: "Posted", render: (m: DeletedMessage) => timeAgo(m.createdAt) },
            { key: "deletedAt", header: "Deleted", render: (m: DeletedMessage) => timeAgo(m.deletedAt) },
          ]}
          data={deleted}
          keyField="id"
          loading={loading}
          pageSize={20}
          emptyMessage="No deleted messages tracked yet."
        />
      )}

      {tab === "edited" && (
        <DataTable
          columns={[
            { key: "authorUsername", header: "Author", render: (m: EditedMessage) => <span className="text-text-primary">{m.authorUsername}</span> },
            { key: "channelName", header: "Channel", render: (m: EditedMessage) => <Badge variant="default">#{m.channelName}</Badge> },
            {
              key: "diff", header: "Change",
              render: (m: EditedMessage) => (
                <div className="max-w-[300px]">
                  <span className="text-red text-xs line-through block truncate">{truncate(m.oldContent, 40)}</span>
                  <span className="text-green text-xs block truncate">{truncate(m.newContent, 40)}</span>
                </div>
              ),
            },
            { key: "editedAt", header: "Edited", render: (m: EditedMessage) => timeAgo(m.editedAt) },
          ]}
          data={edited}
          keyField="id"
          loading={loading}
          pageSize={20}
          emptyMessage="No edited messages tracked yet."
        />
      )}

      {tab === "search" && (
        <>
          <Card className="mb-6">
            <CardHeader><CardTitle>Full-Text Message Search</CardTitle></CardHeader>
            <CardContent>
              <form onSubmit={handleSearch} className="flex gap-3">
                <Input placeholder="Search messages..." icon={<Search className="w-4 h-4" />} className="flex-1" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                <Select options={[{ label: "All Channels", value: "" }, ...channels.map(c => ({ label: `#${c.name}`, value: c.id }))]} value={searchChannel} onChange={setSearchChannel} className="w-48" />
                <Button variant="primary" type="submit">Search</Button>
              </form>
            </CardContent>
          </Card>
          <DataTable
            columns={[
              { key: "authorUsername", header: "Author", render: (m: SearchMessage) => <span className="text-text-primary">{m.authorUsername}</span> },
              { key: "content", header: "Content", render: (m: SearchMessage) => <span className="text-sm text-text-secondary max-w-[400px] truncate block">{truncate(m.content, 100)}</span> },
              { key: "createdAt", header: "Sent", render: (m: SearchMessage) => timeAgo(m.createdAt) },
            ]}
            data={searchResults}
            keyField="id"
            loading={loading}
            pageSize={20}
            emptyMessage={searchQuery ? "No messages found." : "Enter a search query to find messages across all channels."}
          />
        </>
      )}

      {tab === "media" && (
        <DataTable
          columns={[
            { key: "authorUsername", header: "Author", render: (m: MediaMessage) => <span className="text-text-primary">{m.authorUsername}</span> },
            { key: "content", header: "Message", render: (m: MediaMessage) => <span className="text-sm text-text-secondary max-w-[300px] truncate block">{truncate(m.content || "[attachment]", 80)}</span> },
            { key: "attachments", header: "Attachments", render: (m: MediaMessage) => {
              try {
                const atts = JSON.parse(m.attachments || "[]");
                return <Badge variant="default">{atts.length} file{atts.length !== 1 ? "s" : ""}</Badge>;
              } catch { return <Badge variant="default">1 file</Badge>; }
            }},
            { key: "createdAt", header: "Sent", render: (m: MediaMessage) => timeAgo(m.createdAt) },
          ]}
          data={mediaItems}
          keyField="id"
          loading={loading}
          pageSize={20}
          emptyMessage="No media attachments found. Share some images to see them here!"
        />
      )}

      {tab === "pinned" && (
        <DataTable
          columns={[
            { key: "authorUsername", header: "Author", render: (m: SearchMessage) => <span className="text-text-primary">{m.authorUsername}</span> },
            { key: "content", header: "Content", render: (m: SearchMessage) => <span className="text-sm text-text-secondary max-w-[400px] truncate block">{truncate(m.content, 100)}</span> },
            { key: "createdAt", header: "Pinned", render: (m: SearchMessage) => timeAgo(m.createdAt) },
          ]}
          data={pinnedItems}
          keyField="id"
          loading={loading}
          pageSize={20}
          emptyMessage="No pinned messages found. Pin some messages to see them here!"
        />
      )}
    </div>
  );
}
