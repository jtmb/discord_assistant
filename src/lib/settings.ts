import { db, settings } from "@/lib/db";
import { eq } from "drizzle-orm";

const cache = new Map<string, string>();

function bustCache(key: string) {
  cache.delete(key);
}

export function bustAllCache() {
  cache.clear();
}

export async function getSetting(key: string): Promise<string | null> {
  if (cache.has(key)) return cache.get(key)!;

  const rows = await db.select({ value: settings.value })
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);

  const value = rows[0]?.value ?? null;
  if (value !== null) cache.set(key, value);
  return value;
}

export function getSettingSync(key: string): string | null {
  if (cache.has(key)) return cache.get(key)!;
  return null;
}

export async function getSettingWithDefault(key: string, defaultValue: string): Promise<string> {
  const val = await getSetting(key);
  return val ?? defaultValue;
}

export async function getBooleanSetting(key: string, defaultVal = false): Promise<boolean> {
  const val = await getSetting(key);
  if (val === null) return defaultVal;
  return val === "true" || val === "1";
}

export function getBooleanSettingSync(key: string, defaultVal = false): boolean {
  const val = getSettingSync(key);
  if (val === null) return defaultVal;
  return val === "true" || val === "1";
}

export async function getNumberSetting(key: string, defaultVal = 0): Promise<number> {
  const val = await getSetting(key);
  if (val === null) return defaultVal;
  const num = Number(val);
  return isNaN(num) ? defaultVal : num;
}

export function getNumberSettingSync(key: string, defaultVal = 0): number {
  const val = getSettingSync(key);
  if (val === null) return defaultVal;
  const num = Number(val);
  return isNaN(num) ? defaultVal : num;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const rows = await db.select({ key: settings.key })
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);

  if (rows.length > 0) {
    await db.update(settings)
      .set({ value, updatedAt: new Date() })
      .where(eq(settings.key, key));
  } else {
    await db.insert(settings).values({ key, value, updatedAt: new Date() });
  }

  cache.set(key, value);
}

export async function setSettingsBatch(entries: Record<string, string>): Promise<void> {
  for (const [key, value] of Object.entries(entries)) {
    await setSetting(key, value);
  }
}

export async function getAllSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(settings);
  const result: Record<string, string> = {};
  for (const row of rows) {
    result[row.key] = row.value;
    cache.set(row.key, row.value);
  }
  return result;
}

export async function getAllSettingsGrouped(): Promise<Record<string, Record<string, string>>> {
  const all = await getAllSettings();
  const grouped: Record<string, Record<string, string>> = {};
  for (const [key, value] of Object.entries(all)) {
    const parts = key.split(".");
    const section = parts[0];
    if (!grouped[section]) grouped[section] = {};
    grouped[section][parts.slice(1).join(".")] = value;
  }
  return grouped;
}

export async function isFeatureEnabled(featureKey: string): Promise<boolean> {
  return getBooleanSetting(`features.${featureKey}`, true);
}

// Preload all settings into cache on startup
export async function preloadSettings(): Promise<void> {
  const all = await getAllSettings();
  for (const [key, value] of Object.entries(all)) {
    cache.set(key, value);
  }
}
