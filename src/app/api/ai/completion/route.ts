import { NextRequest, NextResponse } from "next/server";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, model: reqModel, temperature, max_tokens } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Missing messages array" }, { status: 400 });
    }

    const provider = (await getSetting("ai.provider")) || "openai";
    const fastModel = await getSetting("ai.fast_model");
    const defaultModel = (await getSetting("ai.model")) || "gpt-4o-mini";
    const model = reqModel || fastModel || defaultModel;

    let endpoint: string;
    let apiKey: string | null = null;

    if (provider === "lmstudio") {
      endpoint = (await getSetting("ai.lmstudio.endpoint")) || "http://localhost:1234/v1";
    } else if (provider === "openai") {
      endpoint = (await getSetting("ai.openai.endpoint")) || "https://api.openai.com/v1";
      apiKey = await getSetting("ai.openai.api_key");
    } else {
      // custom
      endpoint = (await getSetting("ai.custom.endpoint")) || "http://localhost:1234/v1";
      apiKey = await getSetting("ai.custom.api_key");
    }

    const cleanEndpoint = endpoint.replace(/\/+$/, "");
    const url = `${cleanEndpoint}/chat/completions`;

    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (apiKey) headers["Authorization"] = `Bearer ${apiKey}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 300_000); // 5 min timeout for reasoning models

    const payload: Record<string, unknown> = {
      model,
      messages,
      temperature: temperature ?? 0.7,
      max_tokens: max_tokens ?? 1024,
    };

    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return NextResponse.json(
        { error: `AI provider returned HTTP ${res.status}: ${errText.slice(0, 200)}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const msg = data.choices?.[0]?.message;
    // Handle reasoning models: fall back to reasoning_content if content is empty
    const content = (msg?.content || msg?.reasoning_content || "").trim();

    return NextResponse.json({ content, model: data.model || model });
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Request timed out. The AI model took too long to respond."
        : err instanceof Error
          ? err.message
          : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
