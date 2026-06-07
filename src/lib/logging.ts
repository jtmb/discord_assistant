import { db, eventLogs } from "@/lib/db";
import { getBooleanSetting } from "./settings";
import { eventBus, SSEEvents } from "./sse";

const logEventTypes: Record<string, string> = {
  member_join: "logging.member_join",
  member_leave: "logging.member_leave",
  member_ban: "logging.member_ban",
  member_unban: "logging.member_unban",
  message_delete: "logging.message_delete",
  message_edit: "logging.message_edit",
  channel_create: "logging.channel_create",
  channel_delete: "logging.channel_delete",
  role_create: "logging.role_create",
  role_delete: "logging.role_delete",
  voice_join: "logging.voice_join",
  voice_leave: "logging.voice_leave",
  infraction_create: "logging.infraction_create",
};

export async function logEvent(
  guildId: string,
  type: string,
  data: Record<string, unknown>
): Promise<void> {
  // Check if this event type is enabled
  const settingKey = logEventTypes[type];
  if (settingKey) {
    const enabled = await getBooleanSetting(settingKey, true);
    if (!enabled) return;
  }

  try {
    await db.insert(eventLogs).values({
      guildId,
      type,
      data: JSON.stringify(data),
    });

    // Push to SSE for real-time UI updates
    eventBus.publish(guildId, type, data);

    // Dispatch external webhooks if configured
    dispatchWebhook(type, data).catch((err) =>
      console.error("Webhook dispatch error:", err)
    );
  } catch (err) {
    console.error("Error logging event:", err);
  }
}

async function dispatchWebhook(
  type: string,
  data: Record<string, unknown>
): Promise<void> {
  const { getSetting } = await import("./settings");
  const webhookUrl = await getSetting("notifications.webhook_url");
  if (!webhookUrl) return;

  const webhookEventsRaw = await getSetting("notifications.webhook_events");
  const webhookEvents: string[] = webhookEventsRaw
    ? JSON.parse(webhookEventsRaw)
    : [];
  if (!webhookEvents.includes(type)) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: type,
        timestamp: new Date().toISOString(),
        data,
      }),
    });
  } catch (err) {
    console.error("Failed to dispatch webhook:", err);
  }
}
