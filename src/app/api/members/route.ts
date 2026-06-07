import { NextRequest, NextResponse } from "next/server";
import { db, members, guilds, memberRoles, roles } from "@/lib/db";
import { eq, sql } from "drizzle-orm";
import { getSetting } from "@/lib/settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const guildId = await getSetting("discord.guild_id");
    if (!guildId) return NextResponse.json({ members: [] });

    const memberList = await db.select({
      id: members.id,
      username: members.username,
      avatar: members.avatar,
      nickname: members.nickname,
      joinedAt: members.joinedAt,
      lastActive: members.lastActive,
      isBot: members.isBot,
      xp: members.xp,
      level: members.level,
      messageCount: members.messageCount,
      notes: members.notes,
    }).from(members).where(eq(members.guildId, guildId)).orderBy(sql`${members.username} asc`);

    // Fetch roles for all members in this guild
    const allMappings = await db.select({
      memberId: memberRoles.memberId,
      roleId: memberRoles.roleId,
      roleName: roles.name,
      roleColor: roles.color,
    }).from(memberRoles)
      .innerJoin(roles, eq(memberRoles.roleId, roles.id))
      .where(eq(roles.guildId, guildId));

    // Group roles by member
    const rolesByMember: Record<string, Array<{ id: string; name: string; color: number }>> = {};
    for (const r of allMappings) {
      if (!rolesByMember[r.memberId]) rolesByMember[r.memberId] = [];
      rolesByMember[r.memberId].push({ id: r.roleId, name: r.roleName ?? "", color: r.roleColor ?? 0 });
    }

    const membersWithRoles = memberList.map(m => ({
      ...m,
      roles: rolesByMember[m.id] || [],
    }));

    return NextResponse.json({ members: membersWithRoles });
  } catch (err) {
    console.error("Members API error:", err);
    return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 });
  }
}
