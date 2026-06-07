/**
 * File-based sync status store.
 * The bot process writes sync progress to a JSON file; the Next.js API reads it.
 * This avoids cross-process memory issues since the bot is a separate process.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";

const DATA_DIR = join(process.cwd(), "data");
const STATUS_FILE = join(DATA_DIR, "sync-status.json");

export interface SyncState {
  syncing: boolean;
  startedAt: string | null;
  phase: string;
  message: string;
  progress: number; // 0-100
  channelsDone: number;
  channelsTotal: number;
  messagesIndexed: number;
}

const DEFAULT_STATE: SyncState = {
  syncing: false,
  startedAt: null,
  phase: "",
  message: "",
  progress: 0,
  channelsDone: 0,
  channelsTotal: 0,
  messagesIndexed: 0,
};

/** Read current sync state from disk. Always returns a valid SyncState. */
export function getSyncState(): SyncState {
  try {
    if (!existsSync(STATUS_FILE)) return { ...DEFAULT_STATE };
    const raw = readFileSync(STATUS_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

/** Update sync state on disk. Merges partial state with current state. */
export function updateSyncState(partial: Partial<SyncState>): void {
  try {
    if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
    const current = getSyncState();
    const next: SyncState = { ...current, ...partial };
    writeFileSync(STATUS_FILE, JSON.stringify(next, null, 2));
  } catch {
    // Silently fail — status is non-critical
  }
}

/** Reset sync state to defaults (call when sync completes). */
export function clearSyncState(): void {
  try {
    writeFileSync(STATUS_FILE, JSON.stringify(DEFAULT_STATE, null, 2));
  } catch {
    // Silently fail
  }
}
