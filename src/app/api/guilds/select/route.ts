import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { setSettingsBatch } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { guildId, guildName, guildIcon } = body as { guildId: string; guildName?: string; guildIcon?: string };

    if (!guildId || typeof guildId !== "string") {
      return NextResponse.json({ error: "guildId is required" }, { status: 400 });
    }

    const updates: Record<string, string> = {
      "discord.guild_id": guildId,
    };

    if (guildName) {
      updates["general.server_name"] = guildName;
    }

    if (guildIcon) {
      updates["discord.guild_icon"] = guildIcon;
    }

    await setSettingsBatch(updates);

    return NextResponse.json({
      success: true,
      guildId,
      guildName: guildName || null,
    });
  } catch (err) {
    console.error("[Guild Select API] Error:", err);
    return NextResponse.json({ error: "Failed to select guild" }, { status: 500 });
  }
}
