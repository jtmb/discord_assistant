import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { resolve } from "path";

const MAX_SNOWFLAKE = 9223372036854775807n;

/** Validate a Discord snowflake: 17-19 digits, ≤ MAX_SNOWFLAKE */
export function isValidSnowflake(value: string): boolean {
  if (!/^\d{17,19}$/.test(value)) return false;
  try {
    return BigInt(value) <= MAX_SNOWFLAKE;
  } catch {
    return false;
  }
}

const CREDENTIALS_FILE = resolve(process.cwd(), "data", "credentials.json");

interface Credentials {
  DISCORD_CLIENT_ID?: string;
  DISCORD_CLIENT_SECRET?: string;
}

function ensureDataDir() {
  const dir = resolve(process.cwd(), "data");
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
}

export function readCredentials(): Credentials {
  try {
    ensureDataDir();
    if (existsSync(CREDENTIALS_FILE)) {
      const raw = readFileSync(CREDENTIALS_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch {
    // file doesn't exist or is corrupt — that's fine
  }
  return {};
}

export function writeCredentials(creds: Credentials): void {
  ensureDataDir();
  writeFileSync(CREDENTIALS_FILE, JSON.stringify(creds, null, 2), "utf-8");
}

/** Returns the effective Discord client ID (runtime file > env var) */
export function getDiscordClientId(): string | undefined {
  const runtime = readCredentials();
  return runtime.DISCORD_CLIENT_ID || process.env.DISCORD_CLIENT_ID;
}

/** Returns the effective Discord client secret (runtime file > env var) */
export function getDiscordClientSecret(): string | undefined {
  const runtime = readCredentials();
  return runtime.DISCORD_CLIENT_SECRET || process.env.DISCORD_CLIENT_SECRET;
}

/** Check if valid Discord credentials are available */
export function hasDiscordCredentials(): boolean {
  const id = getDiscordClientId();
  const secret = getDiscordClientSecret();
  return Boolean(id && secret && isValidSnowflake(id) && secret.length > 0);
}
