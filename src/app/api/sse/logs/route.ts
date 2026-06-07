import { NextRequest } from "next/server";
import { eventBus } from "@/lib/sse";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const guildId = searchParams.get("guildId") || "*";
      const types = searchParams.get("types")?.split(",") || ["event_log", "member_joined", "member_left", "message_sent", "message_deleted", "message_edited"];

      const unsubscribe = eventBus.subscribe(
        guildId,
        types,
        (type, data) => {
          try {
            const payload = `data: ${JSON.stringify({ type, data, timestamp: Date.now() })}\n\n`;
            controller.enqueue(encoder.encode(payload));
          } catch {
            // Controller closed
          }
        }
      );

      // Send initial connected message
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: "connected", data: { timestamp: Date.now() } })}\n\n`));

      // Handle disconnect
      req.signal.addEventListener("abort", () => {
        unsubscribe();
        try { controller.close(); } catch {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
