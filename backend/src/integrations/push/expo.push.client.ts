/**
 * Minimal Expo Push API client.
 *
 * Expo fans a message out to APNs/FCM, so the backend only needs the device
 * token (`ExponentPushToken[...]`) that the mobile app registered. No account
 * credentials are required for the public push endpoint; set
 * `EXPO_ACCESS_TOKEN` only if the project enables enhanced push security.
 */

const EXPO_PUSH_URL = "https://exp.host/--/api/v2/push/send";

/** Expo accepts at most 100 messages per request. */
const PUSH_CHUNK_SIZE = 100;

/** Android channel created by the mobile NotificationProvider. */
const ANDROID_CHANNEL_ID = "sipatChannel";

export interface ExpoPushMessage {
  to: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

export interface ExpoPushResult {
  /** Tokens Expo says are no longer registered (uninstalled app / new device). */
  invalidTokens: string[];
  /** Messages accepted by Expo. */
  delivered: number;
}

interface ExpoPushTicket {
  status: "ok" | "error";
  message?: string;
  details?: { error?: string };
}

interface ExpoPushResponse {
  data?: ExpoPushTicket[];
  errors?: { message?: string }[];
}

/** Build a single Expo message with the app's notification defaults. */
function toExpoMessage(message: ExpoPushMessage): Record<string, unknown> {
  return {
    to: message.to,
    title: message.title,
    body: message.body,
    data: message.data ?? {},
    sound: "default",
    priority: "high",
    channelId: ANDROID_CHANNEL_ID,
  };
}

async function sendChunk(messages: ExpoPushMessage[]): Promise<ExpoPushResult> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Accept-Encoding": "gzip, deflate",
    "Content-Type": "application/json",
  };

  const accessToken = process.env.EXPO_ACCESS_TOKEN?.trim();

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  try {
    const response = await fetch(EXPO_PUSH_URL, {
      method: "POST",
      headers,
      body: JSON.stringify(messages.map(toExpoMessage)),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      console.error(
        `Expo push request failed: ${response.status} ${response.statusText}`,
      );
      return { invalidTokens: [], delivered: 0 };
    }

    const payload = (await response.json()) as ExpoPushResponse;
    const tickets = payload.data ?? [];

    const invalidTokens: string[] = [];
    let delivered = 0;

    tickets.forEach((ticket, index) => {
      if (ticket.status === "ok") {
        delivered += 1;
        return;
      }

      if (ticket.details?.error === "DeviceNotRegistered") {
        const token = messages[index]?.to;
        if (token) invalidTokens.push(token);
        return;
      }

      console.error(
        `Expo push ticket error for ${messages[index]?.to ?? "unknown token"}:`,
        ticket.message ?? ticket.details?.error ?? "unknown error",
      );
    });

    return { invalidTokens, delivered };
  } catch (error) {
    // Push delivery is best-effort: the notification row is already stored, so
    // a provider outage must never fail the caller.
    console.error("Expo push request threw:", error);
    return { invalidTokens: [], delivered: 0 };
  }
}

/**
 * Send push messages in Expo-sized batches. Never throws: callers persist the
 * notification first and treat delivery as a side effect.
 */
export async function sendExpoPushMessages(
  messages: ExpoPushMessage[],
): Promise<ExpoPushResult> {
  if (messages.length === 0) {
    return { invalidTokens: [], delivered: 0 };
  }

  const invalidTokens: string[] = [];
  let delivered = 0;

  for (let index = 0; index < messages.length; index += PUSH_CHUNK_SIZE) {
    const result = await sendChunk(
      messages.slice(index, index + PUSH_CHUNK_SIZE),
    );

    invalidTokens.push(...result.invalidTokens);
    delivered += result.delivered;
  }

  return { invalidTokens, delivered };
}
