import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { existsSync, readFileSync, unlinkSync } from "fs";
import { join } from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PID_FILE = join(process.cwd(), "data", "bot.pid");

export async function POST(_req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!existsSync(PID_FILE)) {
      return NextResponse.json({ error: "Bot is not running" }, { status: 404 });
    }

    const pidStr = readFileSync(PID_FILE, "utf-8").trim();
    const pid = parseInt(pidStr, 10);

    try {
      // Try graceful shutdown first
      process.kill(pid, "SIGTERM");
    } catch {
      // Process already dead
      try { unlinkSync(PID_FILE); } catch {}
      return NextResponse.json({ success: true, message: "Bot was not running" });
    }

    // Wait a moment, then force kill if still running
    await new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      process.kill(pid, 0); // Check if still alive
      // Force kill
      process.kill(pid, "SIGKILL");
    } catch {
      // Already dead
    }

    // Clean up PID file
    try { unlinkSync(PID_FILE); } catch {}

    return NextResponse.json({ success: true, message: "Bot stopped" });
  } catch (err) {
    console.error("Bot stop error:", err);
    return NextResponse.json({ error: "Failed to stop bot" }, { status: 500 });
  }
}
