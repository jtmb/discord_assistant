import OpenAI from "openai";
import { getSetting, getNumberSetting } from "./settings";

let cachedClient: OpenAI | null = null;
let cachedConfig: string | null = null;

async function buildClientConfig() {
  const [provider, endpoint, apiKey] = await Promise.all([
    getSetting("ai.provider"),
    getSetting("ai.endpoint"),
    getSetting("ai.api_key"),
  ]);

  const configStr = JSON.stringify({ provider, endpoint, apiKey });
  return { provider, endpoint: endpoint || "http://localhost:1234/v1", apiKey: apiKey || "not-needed", configStr };
}

export async function getAIClient(): Promise<OpenAI> {
  const { endpoint, apiKey, configStr } = await buildClientConfig();

  if (cachedClient && cachedConfig === configStr) {
    return cachedClient;
  }

  cachedClient = new OpenAI({
    baseURL: endpoint,
    apiKey: apiKey || "not-needed",
  });
  cachedConfig = configStr;
  return cachedClient;
}

export async function getAIModel(): Promise<string> {
  return (await getSetting("ai.model")) || "local-model";
}

export async function getAITemperature(): Promise<number> {
  return getNumberSetting("ai.temperature", 0.7);
}

export async function getAIMaxTokens(): Promise<number> {
  return getNumberSetting("ai.max_tokens", 1024);
}

export async function getAISystemPrompt(): Promise<string> {
  return (await getSetting("ai.system_prompt")) || "You are a helpful Discord server assistant.";
}

export async function aiChat(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  options?: { temperature?: number; maxTokens?: number; model?: string }
): Promise<string | null> {
  try {
    const client = await getAIClient();
    const model = options?.model || (await getAIModel());
    const temperature = options?.temperature ?? (await getAITemperature());
    const maxTokens = options?.maxTokens ?? (await getAIMaxTokens());

    const response = await client.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
    });

    return response.choices[0]?.message?.content || null;
  } catch (err) {
    console.error("AI chat error:", err);
    return null;
  }
}

export async function aiChatWithSystem(
  systemPrompt: string,
  userMessage: string,
  options?: { temperature?: number; maxTokens?: number; model?: string }
): Promise<string | null> {
  return aiChat(
    [
      { role: "system", content: systemPrompt },
      { role: "user", content: userMessage },
    ],
    options
  );
}

export async function aiChatStream(
  messages: Array<{ role: "system" | "user" | "assistant"; content: string }>,
  onChunk: (chunk: string) => void,
  options?: { temperature?: number; maxTokens?: number; model?: string }
): Promise<string> {
  const client = await getAIClient();
  const model = options?.model || (await getAIModel());
  const temperature = options?.temperature ?? (await getAITemperature());
  const maxTokens = options?.maxTokens ?? (await getAIMaxTokens());

  const stream = await client.chat.completions.create({
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
    stream: true,
  });

  let fullContent = "";
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || "";
    if (content) {
      fullContent += content;
      onChunk(content);
    }
  }
  return fullContent;
}

export async function aiModerate(content: string): Promise<{
  toxicity: number;
  sentiment: number;
  flagged: boolean;
  reasoning: string;
} | null> {
  const prompt = `Analyze the following message for toxicity and sentiment.
Return a JSON object with:
- toxicity: number 0-100 (0=completely safe, 100=extremely toxic)
- sentiment: number -100 to 100 (-100=very negative, 0=neutral, 100=very positive)
- flagged: boolean (true if the message should be flagged)
- reasoning: short explanation

Message: "${content}"

Respond with ONLY the JSON object, no other text.`;

  const result = await aiChatWithSystem(
    "You are a content moderation AI. You analyze messages and return JSON only.",
    prompt,
    { temperature: 0.1, maxTokens: 200 }
  );

  if (!result) return null;

  try {
    const cleaned = result.replace(/```json\n?|\n?```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    console.error("Failed to parse moderation result:", result);
    return null;
  }
}

export async function aiSummarize(
  messages: Array<{ author: string; content: string }>,
  options?: { temperature?: number; maxTokens?: number }
): Promise<string | null> {
  const transcript = messages
    .map((m) => `[${m.author}]: ${m.content}`)
    .join("\n");

  const prompt = `Summarize the following conversation from a Discord channel. 
Include key topics discussed, decisions made, and any action items.
Keep it concise but informative. Use bullet points for key points.

Conversation:
${transcript}`;

  return aiChatWithSystem(
    "You are a helpful conversation summarizer. Provide clear, structured summaries.",
    prompt,
    { temperature: 0.4, maxTokens: options?.maxTokens || 800 }
  );
}

export async function aiTestConnection(): Promise<{ success: boolean; message: string }> {
  try {
    const client = await getAIClient();
    const model = await getAIModel();
    const response = await client.chat.completions.create({
      model,
      messages: [{ role: "user", content: "Say 'Connection successful!' in one sentence." }],
      max_tokens: 50,
    });
    const content = response.choices[0]?.message?.content || "No response";
    return { success: true, message: content };
  } catch (err: any) {
    return {
      success: false,
      message: err?.message || "Connection failed. Check your endpoint URL and model name.",
    };
  }
}
