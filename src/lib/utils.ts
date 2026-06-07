import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function formatNumber(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toString();
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours < 24) return `${hours}h ${remainingMinutes}m`;
  const days = Math.floor(hours / 24);
  const remainingHours = hours % 24;
  return `${days}d ${remainingHours}h`;
}

export function timeAgo(date: Date | string | number): string {
  const now = Date.now();
  const then = new Date(date).getTime();
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

export function getRoleColor(color: number): string {
  if (color === 0) return "#99AAB5";
  return `#${color.toString(16).padStart(6, "0")}`;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "online": return "#57F287";
    case "idle": return "#FEE75C";
    case "dnd": return "#ED4245";
    case "offline": default: return "#72767D";
  }
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

export function generateId(): string {
  return crypto.randomUUID?.() ?? Math.random().toString(36).slice(2);
}

export const DISCORD_EPOCH = 1420070400000;

export function snowflakeToDate(snowflake: string): Date {
  const int = BigInt(snowflake);
  const ms = Number(int >> 22n) + DISCORD_EPOCH;
  return new Date(ms);
}

export function isNewAccount(createdAt: Date): boolean {
  const ageDays = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
  return ageDays < 7;
}

export function isSuspiciousAccount(createdAt: Date, hasAvatar: boolean): boolean {
  const ageDays = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
  return ageDays < 30 && !hasAvatar;
}

/** Construct a Discord CDN avatar URL from a user ID and avatar hash. */
export function getAvatarUrl(userId: string, avatarHash: string | null, size = 128): string | null {
  if (!avatarHash) return null;
  // If it's already a full URL, return as-is
  if (avatarHash.startsWith("http")) return avatarHash;
  const ext = avatarHash.startsWith("a_") ? "gif" : "png";
  return `https://cdn.discordapp.com/avatars/${userId}/${avatarHash}.${ext}?size=${size}`;
}
