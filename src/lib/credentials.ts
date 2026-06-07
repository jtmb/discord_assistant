/**
 * Credential management — stores Discord secrets in the settings DB with
 * AES-256-GCM encryption (via lib/encryption). Falls back to environment
 * variables for cold starts where the DB hasn't been preloaded yet.
 *
 * IMPORTANT: Secrets are NEVER written to disk as plaintext. The old
 * data/credentials.json approach has been removed.
 */

import { encrypt, decrypt } from "@/lib/encryption";
import { getSetting, setSetting } from "@/lib/settings";

const MAX_SNOWFLAKE = 9223372036854775807n;

// ── In-memory cache (loaded at startup, never touches disk) ──────────────
let _cachedClientId: string | null | undefined = undefined;
let _cachedClientSecret: string | null | undefined = undefined;

/** Validate a Discord snowflake: 17-19 digits, ≤ MAX_SNOWFLAKE */
export function isValidSnowflake(value: string): boolean {
  if (!/^\d{17,19}$/.test(value)) return false;
  try {
    return BigInt(value) <= MAX_SNOWFLAKE;
  } catch {
    return false;
  }
}

// ── Sync accessors (safe for NextAuth module-level init) ─────────────────

/** Returns the effective Discord client ID (memory cache > env var) */
export function getDiscordClientId(): string | undefined {
  if (_cachedClientId != null) return _cachedClientId;
  return process.env.DISCORD_CLIENT_ID || undefined;
}

/** Returns the effective Discord client secret (memory cache > env var) */
export function getDiscordClientSecret(): string | undefined {
  if (_cachedClientSecret != null) return _cachedClientSecret;
  return process.env.DISCORD_CLIENT_SECRET || undefined;
}

/** Check if valid Discord credentials are available */
export function hasDiscordCredentials(): boolean {
  const id = getDiscordClientId();
  const secret = getDiscordClientSecret();
  return Boolean(id && secret && isValidSnowflake(id) && secret.length > 0);
}

// ── Async DB-backed operations ───────────────────────────────────────────

const DB_KEY_ID = "discord.client_id";
const DB_KEY_SECRET = "discord.client_secret";

/** Load credentials from the encrypted settings DB into memory */
export async function preloadCredentials(): Promise<void> {
  try {
    const [dbId, dbSecretEncrypted] = await Promise.all([
      getSetting(DB_KEY_ID),
      getSetting(DB_KEY_SECRET),
    ]);

    if (dbId) _cachedClientId = dbId;
    if (dbSecretEncrypted) {
      try {
        _cachedClientSecret = decrypt(dbSecretEncrypted);
      } catch (err) {
        console.error("[credentials] Failed to decrypt client secret:", err);
      }
    }
  } catch (err) {
    console.error("[credentials] Failed to preload from DB:", err);
  }
}

/** Write credentials to the encrypted settings DB + update memory cache */
export async function writeCredentials(creds: {
  DISCORD_CLIENT_ID?: string;
  DISCORD_CLIENT_SECRET?: string;
}): Promise<void> {
  const { DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET } = creds;

  if (DISCORD_CLIENT_ID !== undefined) {
    await setSetting(DB_KEY_ID, DISCORD_CLIENT_ID);
    _cachedClientId = DISCORD_CLIENT_ID;
    process.env.DISCORD_CLIENT_ID = DISCORD_CLIENT_ID;
  }

  if (DISCORD_CLIENT_SECRET !== undefined) {
    const encrypted = encrypt(DISCORD_CLIENT_SECRET);
    await setSetting(DB_KEY_SECRET, encrypted);
    _cachedClientSecret = DISCORD_CLIENT_SECRET;
    process.env.DISCORD_CLIENT_SECRET = DISCORD_CLIENT_SECRET;
  }
}
