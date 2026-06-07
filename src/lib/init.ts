import { preloadCredentials } from "@/lib/credentials";

let _preloaded = false;

/** Call once at server startup to decrypt credentials from DB into memory */
export async function ensureCredentialsLoaded(): Promise<void> {
  if (_preloaded) return;
  _preloaded = true;
  try {
    await preloadCredentials();
  } catch (err) {
    console.error("[init] Failed to preload credentials:", err);
  }
}
