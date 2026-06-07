import { NextResponse } from "next/server";
import { db, birthdays, members } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ birthdays: [] });

    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentDay = now.getDate();

    // Get all birthdays, sorted by upcoming
    const list = await db.select({
      memberId: birthdays.memberId,
      month: birthdays.month,
      day: birthdays.day,
      username: members.username,
      avatar: members.avatar,
    }).from(birthdays)
      .innerJoin(members, eq(birthdays.memberId, members.id))
      .where(eq(birthdays.guildId, guildId))
      .all();

    // Sort by upcoming (closest to today)
    const sorted = list.sort((a, b) => {
      const aDays = daysUntil(a.month, a.day, currentMonth, currentDay);
      const bDays = daysUntil(b.month, b.day, currentMonth, currentDay);
      return aDays - bDays;
    });

    return NextResponse.json({
      birthdays: sorted.map((b) => ({
        memberId: b.memberId,
        username: b.username,
        avatar: b.avatar,
        month: b.month,
        day: b.day,
      })),
    });
  } catch (err) {
    console.error("Birthdays API error:", err);
    return NextResponse.json({ error: "Failed to fetch birthdays" }, { status: 500 });
  }
}

function daysUntil(month: number, day: number, currentMonth: number, currentDay: number): number {
  const target = new Date(new Date().getFullYear(), month - 1, day);
  const now = new Date(new Date().getFullYear(), currentMonth - 1, currentDay);
  if (target < now) target.setFullYear(target.getFullYear() + 1);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
