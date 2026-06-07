import { NextRequest, NextResponse } from "next/server";
import { getAllSettings, setSettingsBatch } from "@/lib/settings";
import { auth } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const map = await getAllSettings();
    return NextResponse.json({ settings: map });
  } catch (err) {
    console.error("Settings API error:", err);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { settings: newSettings } = body as { settings: Record<string, string> };

    await setSettingsBatch(newSettings);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Settings save error:", err);
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}


