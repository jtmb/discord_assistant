import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { getSyncState, SyncState } from "@/lib/syncStatus";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PID_FILE = join(process.cwd(), "data", "bot.pid");
const LOG_FILE = join(process.cwd(), "data", "bot.log");

interface BotStatus {
  running: boolean;
  pid: number | null;
  uptime: number | null;
  startedAt: string | null;
  recentLogs: string[];
  syncStatus: SyncState;
}

export async function GET(_req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!existsSync(PID_FILE)) {
      return NextResponse.json({
        running: false,
        pid: null,
        uptime: null,
        startedAt: null,
        recentLogs: [],
        syncStatus: getSyncState(),
      } as BotStatus);
    }

    const pidStr = readFileSync(PID_FILE, "utf-8").trim();
    const pid = parseInt(pidStr, 10);

    // Check if process is actually running
    let running = false;
    let startedAt: string | null = null;
    let uptime: number | null = null;

    try {
      // Send signal 0 to check if process exists
      process.kill(pid, 0);
      running = true;

      // Read process start time from /proc
      if (existsSync(`/proc/${pid}/stat`)) {
        const stat = readFileSync(`/proc/${pid}/stat`, "utf-8");
        const parts = stat.split(" ");
        // Field 21 is starttime in clock ticks since boot
        const starttime = parseInt(parts[21], 10);
        if (existsSync("/proc/uptime")) {
          const uptimeStr = readFileSync("/proc/uptime", "utf-8").split(" ")[0];
          const systemUptime = parseFloat(uptimeStr);
          const clkTck = 100; // typical HZ value
          const processUptime = systemUptime - starttime / clkTck;
          uptime = Math.floor(processUptime);
          startedAt = new Date(Date.now() - uptime * 1000).toISOString();
        }
      }
    } catch {
      running = false;
       // PID file is stale
    }

    if (!running) {
      return NextResponse.json({
        running: false,
        pid: null,
        uptime: null,
        startedAt: null,
        recentLogs: [],
        syncStatus: getSyncState(),
      } as BotStatus);
    }

    // Get recent log lines
    let recentLogs: string[] = [];
    if (existsSync(LOG_FILE)) {
      const logContent = readFileSync(LOG_FILE, "utf-8");
      recentLogs = logContent.split("\n").filter(Boolean).slice(-30);
    }

    return NextResponse.json({
      running: true,
      pid,
      uptime,
      startedAt,
      recentLogs,
      syncStatus: getSyncState(),
    } as BotStatus);
  } catch (err) {
    console.error("Bot status error:", err);
    return NextResponse.json({ error: "Failed to get bot status" }, { status: 500 });
  }
}
