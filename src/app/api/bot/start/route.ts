import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { spawn } from "child_process";
import { writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PID_FILE = join(process.cwd(), "data", "bot.pid");
const LOG_FILE = join(process.cwd(), "data", "bot.log");

export async function POST(_req: NextRequest) {
  try {
    const session = await auth();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // Check if already running
    if (existsSync(PID_FILE)) {
      try {
        const pidStr = require("fs").readFileSync(PID_FILE, "utf-8").trim();
        const pid = parseInt(pidStr, 10);
        process.kill(pid, 0); // Check if alive
        return NextResponse.json({ error: "Bot is already running", pid }, { status: 409 });
      } catch {
        // PID file is stale, we'll overwrite
      }
    }

    // Ensure data directory exists
    const dataDir = join(process.cwd(), "data");
    if (!existsSync(dataDir)) mkdirSync(dataDir, { recursive: true });

    // Open log file for append
    const logStream = require("fs").createWriteStream(LOG_FILE, { flags: "a" });

    // Spawn bot process
    const child = spawn("npx", ["tsx", "src/bot/index.ts"], {
      cwd: process.cwd(),
      env: { ...process.env },
      stdio: ["ignore", "pipe", "pipe"],
      detached: false,
    });

    const pid = child.pid!;
    writeFileSync(PID_FILE, pid.toString());

    // Pipe stdout/stderr to log file
    child.stdout?.pipe(logStream);
    child.stderr?.pipe(logStream);

    const timestamp = new Date().toISOString();
    logStream.write(`\n[${timestamp}] Bot started (PID: ${pid})\n`);

    child.on("error", (err) => {
      logStream.write(`\n[${new Date().toISOString()}] Bot error: ${err.message}\n`);
    });

    child.on("exit", (code) => {
      logStream.write(`\n[${new Date().toISOString()}] Bot exited with code ${code}\n`);
      logStream.end();
      // Clean up PID if it matches
      try {
        const currentPid = require("fs").readFileSync(PID_FILE, "utf-8").trim();
        if (parseInt(currentPid, 10) === pid) {
          require("fs").unlinkSync(PID_FILE);
        }
      } catch {}
    });

    return NextResponse.json({
      success: true,
      pid,
      message: "Bot started successfully",
    });
  } catch (err) {
    console.error("Bot start error:", err);
    return NextResponse.json({ error: "Failed to start bot" }, { status: 500 });
  }
}
