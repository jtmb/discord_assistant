// Server-Sent Events (SSE) event bus
// The bot process pushes events, the SSE endpoint reads them for web clients.

type EventHandler = (type: string, data: unknown) => void;

interface EventEntry {
  guildId: string;
  type: string;
  data: unknown;
  timestamp: number;
}

class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map();
  private pendingEvents: EventEntry[] = [];
  private maxPending = 500;

  subscribe(guildId: string, types: string[], handler: EventHandler): () => void;
  subscribe(handler: EventHandler): () => void;
  subscribe(
    guildIdOrHandler: string | EventHandler,
    types?: string[],
    handler?: EventHandler,
  ): () => void {
    // Overload: subscribe(handler)
    if (typeof guildIdOrHandler === "function") {
      const key = "*";
      const h = guildIdOrHandler;
      if (!this.handlers.has(key)) this.handlers.set(key, []);
      this.handlers.get(key)!.push(h);
      return () => {
        const arr = this.handlers.get(key);
        if (arr) {
          const idx = arr.indexOf(h);
          if (idx >= 0) arr.splice(idx, 1);
        }
      };
    }

    // Overload: subscribe(guildId, types, handler)
    const key = `${guildIdOrHandler}:${(types || []).sort().join(",")}`;
    const h = handler!;
    if (!this.handlers.has(key)) this.handlers.set(key, []);
    this.handlers.get(key)!.push(h);
    return () => {
      const arr = this.handlers.get(key);
      if (arr) {
        const idx = arr.indexOf(h);
        if (idx >= 0) arr.splice(idx, 1);
      }
    };
  }

  publish(guildId: string, type: string, data: unknown): void {
    const event: EventEntry = { guildId, type, data, timestamp: Date.now() };
    this.pendingEvents.push(event);
    if (this.pendingEvents.length > this.maxPending) {
      this.pendingEvents = this.pendingEvents.slice(-this.maxPending);
    }

    // Notify specific guild subscribers
    for (const [key, handlers] of this.handlers) {
      if (key === "*") {
        // Wildcard listeners get all events
        for (const handler of handlers) {
          try { handler(type, data); } catch {}
        }
        continue;
      }
      const [handlerGuild, handlerTypes] = key.split(":");
      if (handlerGuild !== guildId && handlerGuild !== "*") continue;
      const typeList = handlerTypes.split(",");
      if (typeList.includes(type) || handlerTypes === "" || typeList.includes("*")) {
        for (const handler of handlers) {
          try { handler(type, data); } catch {}
        }
      }
    }
  }

  getPendingSince(timestamp: number): Array<{ type: string; data: unknown }> {
    return this.pendingEvents
      .filter((e) => e.timestamp > timestamp)
      .map(({ type, data }) => ({ type, data }));
  }
}

export const eventBus = new EventBus();

// Event type constants
export const SSEEvents = {
  // Member events
  MEMBER_JOINED: "member_joined",
  MEMBER_LEFT: "member_left",
  MEMBER_UPDATE: "member_update",
  // Message events
  MESSAGE_SENT: "message_sent",
  MESSAGE_DELETED: "message_deleted",
  MESSAGE_EDITED: "message_edited",
  MESSAGE_CREATE: "message_create",
  // Also export aliases for consistency
  MESSAGE_DELETE: "message_deleted",
  MESSAGE_EDIT: "message_edited",
  // Infraction events
  INFRACTION_CREATED: "infraction_created",
  INFRACTION_UPDATED: "infraction_updated",
  // Voice
  VOICE_STATE_UPDATE: "voice_state_update",
  VOICE_SESSION_ENDED: "voice_session_ended",
  // XP
  XP_GAINED: "xp_gained",
  LEVEL_UP: "level_up",
  // Games
  POLL_UPDATE: "poll_update",
  GIVEAWAY_UPDATE: "giveaway_update",
  // Channel & Role
  CHANNEL_UPDATE: "channel_update",
  ROLE_UPDATE: "role_update",
  // Ban
  BAN_ADD: "ban_add",
  BAN_REMOVE: "ban_remove",
} as const;
