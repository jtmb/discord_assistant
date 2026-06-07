import { Client, VoiceState } from "discord.js";
import { db, voiceSessions } from "@/lib/db";
import { logEvent } from "@/lib/logging";
import { getBooleanSetting } from "@/lib/settings";

const activeSessions = new Map<string, { userId: string; channelId: string; joinedAt: Date }>();

export async function handleVoiceStateUpdate(client: Client, oldState: VoiceState, newState: VoiceState) {
  const guildId = newState.guild?.id || oldState.guild?.id;
  if (!guildId) return;

  const userId = newState.member?.id || oldState.member?.id;
  if (!userId) return;

  // Member joined a voice channel
  if (!oldState.channelId && newState.channelId) {
    activeSessions.set(`${guildId}:${userId}`, {
      userId,
      channelId: newState.channelId,
      joinedAt: new Date(),
    });
  }

  // Member left a voice channel
  if (oldState.channelId && !newState.channelId) {
    const sessionKey = `${guildId}:${userId}`;
    const session = activeSessions.get(sessionKey);
    if (session) {
      const duration = Math.floor((Date.now() - session.joinedAt.getTime()) / 1000);
      try {
        await db.insert(voiceSessions).values({
          guildId,
          memberId: userId,
          channelId: session.channelId,
          joinedAt: session.joinedAt.toISOString(),
          leftAt: new Date().toISOString(),
          duration,
        }).run();
      } catch {}
      activeSessions.delete(sessionKey);
    }

    await logEvent(guildId, "voice_session_ended", {
      memberId: userId,
      channelId: oldState.channelId,
      duration,
    });
  }

  // Member moved channels
  if (oldState.channelId && newState.channelId && oldState.channelId !== newState.channelId) {
    const sessionKey = `${guildId}:${userId}`;
    const session = activeSessions.get(sessionKey);
    if (session) {
      const duration = Math.floor((Date.now() - session.joinedAt.getTime()) / 1000);
      try {
        await db.insert(voiceSessions).values({
          guildId,
          memberId: userId,
          channelId: session.channelId,
          joinedAt: session.joinedAt.toISOString(),
          leftAt: new Date().toISOString(),
          duration,
        }).run();
      } catch {}
      // Start new session
      activeSessions.set(sessionKey, {
        userId,
        channelId: newState.channelId,
        joinedAt: new Date(),
      });
    }
  }
}
