import { Guild, GuildMember, Role, Channel } from "discord.js";
import { db, members, roles, channels, guilds, memberRoles } from "@/lib/db";
import { eq } from "drizzle-orm";
import { logEvent } from "@/lib/logging";

/**
 * Sync all guild members, roles, and channels to the database.
 * Called on bot ready and when switching guilds via SSE.
 */
export async function syncGuildToDatabase(guild: Guild): Promise<{
  members: number;
  roles: number;
  channels: number;
}> {
  console.log(`[Sync] Starting full sync for guild: ${guild.name} (${guild.id})`);

  const result = { members: 0, roles: 0, channels: 0 };

  try {
    // ── Fetch all data from Discord ──
    console.log("[Sync] Fetching members...");
    const guildMembers = await guild.members.fetch();
    console.log(`[Sync] Fetched ${guildMembers.size} members`);

    console.log("[Sync] Fetching roles...");
    const guildRoles = await guild.roles.fetch();
    console.log(`[Sync] Fetched ${guildRoles.size} roles`);

    console.log("[Sync] Fetching channels...");
    const guildChannels = await guild.channels.fetch();
    console.log(`[Sync] Fetched ${guildChannels.size} channels`);

    // ── Upsert members ──
    for (const [, member] of guildMembers) {
      try {
        await db.insert(members).values({
          id: member.id,
          guildId: guild.id,
          username: member.user.username,
          discriminator: member.user.discriminator || "0",
          avatar: member.user.avatar || null,
          nickname: member.nickname || null,
          joinedAt: member.joinedAt || new Date(),
          lastActive: new Date(),
          isBot: member.user.bot ? 1 : 0,
          xp: 0,
          level: 1,
          currency: 0,
          streakDays: 0,
          messageCount: 0,
          voiceSeconds: 0,
          notes: "",
          flags: 0,
        }).onConflictDoUpdate({
          target: members.id,
          set: {
            username: member.user.username,
            discriminator: member.user.discriminator || "0",
            avatar: member.user.avatar || null,
            nickname: member.nickname || null,
          },
        }).run();
        result.members++;
      } catch (e: any) {
        // Skip duplicate key errors
        if (!e.message?.includes("UNIQUE constraint")) {
          console.error(`[Sync] Error upserting member ${member.id}:`, e.message);
        }
      }
    }

    // ── Upsert roles ──
    for (const [, role] of guildRoles) {
      try {
        await db.insert(roles).values({
          id: role.id,
          guildId: guild.id,
          name: role.name,
          color: role.color,
          position: role.position,
          permissions: role.permissions.bitfield.toString(),
          hoist: role.hoist ? 1 : 0,
          managed: role.managed ? 1 : 0,
          mentionable: role.mentionable ? 1 : 0,
        }).onConflictDoUpdate({
          target: roles.id,
          set: {
            name: role.name,
            color: role.color,
            position: role.position,
            permissions: role.permissions.bitfield.toString(),
          },
        }).run();
        result.roles++;
      } catch (e: any) {
        if (!e.message?.includes("UNIQUE constraint")) {
          console.error(`[Sync] Error upserting role ${role.id}:`, e.message);
        }
      }
    }

    // ── Sync member-to-role mappings (skip if already exist) ──
    const existingMappings = new Set<string>();
    try {
      const rows = db.select({ memberId: memberRoles.memberId, roleId: memberRoles.roleId })
        .from(memberRoles)
        .all();
      for (const row of rows) {
        existingMappings.add(`${row.memberId}:${row.roleId}`);
      }
    } catch {}

    for (const [, member] of guildMembers) {
      for (const roleId of member.roles.cache.keys()) {
        const key = `${member.id}:${roleId}`;
        if (!existingMappings.has(key)) {
          try {
            await db.insert(memberRoles).values({
              memberId: member.id,
              roleId: roleId,
            }).run();
          } catch {}
        }
      }
    }

    // ── Upsert channels ──
    for (const [, channel] of guildChannels) {
      try {
        await db.insert(channels).values({
          id: channel.id,
          guildId: guild.id,
          name: channel.name,
          type: channel.type,
          parentId: channel.parentId || null,
          topic: "topic" in channel ? (channel.topic || "") : "",
          position: "position" in channel ? channel.position : 0,
          slowmode: "rateLimitPerUser" in channel ? channel.rateLimitPerUser || 0 : 0,
          nsfw: "nsfw" in channel ? (channel.nsfw ? 1 : 0) : 0,
          permissionOverwrites: "permissionOverwrites" in channel
            ? JSON.stringify(channel.permissionOverwrites.cache.map(po => ({
                id: po.id,
                type: po.type,
                allow: po.allow.bitfield.toString(),
                deny: po.deny.bitfield.toString(),
              })))
            : "[]",
        }).onConflictDoUpdate({
          target: channels.id,
          set: {
            name: channel.name,
            type: channel.type,
            parentId: channel.parentId || null,
            position: "position" in channel ? channel.position : 0,
          },
        }).run();
        result.channels++;
      } catch (e: any) {
        if (!e.message?.includes("UNIQUE constraint")) {
          console.error(`[Sync] Error upserting channel ${channel.id}:`, e.message);
        }
      }
    }

    // ── Insert/update guild record ──
    try {
      await db.insert(guilds).values({
        id: guild.id,
        name: guild.name,
        icon: guild.icon || null,
        ownerId: guild.ownerId,
        memberCount: guild.memberCount,
      }).onConflictDoUpdate({
        target: guilds.id,
        set: {
          name: guild.name,
          icon: guild.icon || null,
          memberCount: guild.memberCount,
        },
      }).run();
    } catch (e: any) {
      console.error("[Sync] Error upserting guild:", e.message);
    }

    console.log(`[Sync] Complete: ${result.members} members, ${result.roles} roles, ${result.channels} channels`);
  } catch (err) {
    console.error("[Sync] Fatal sync error:", err);
  }

  return result;
}
