import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { endpoint } = await req.json();
    if (!endpoint || typeof endpoint !== "string") {
      return NextResponse.json({ error: "Missing endpoint" }, { status: 400 });
    }

    const cleanEndpoint = endpoint.replace(/\/+$/, "");
    const url = `${cleanEndpoint}/models`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { error: `LM Studio returned HTTP ${res.status}` },
        { status: 502 }
      );
    }

    const data = await res.json();
    const models: string[] = data.data?.map((m: { id: string }) => m.id) ?? [];

    return NextResponse.json({ models });
  } catch (err) {
    const message =
      err instanceof Error && err.name === "AbortError"
        ? "Request timed out. Is LM Studio running?"
        : err instanceof Error
          ? err.message
          : "Unknown error";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
