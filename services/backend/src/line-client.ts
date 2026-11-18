import { LINE_CHANNEL_ACCESS_TOKEN } from "./runtime.js";
import { lineWebhookContext, logLineStage } from "./line-webhook-context.js";

export type LineMessage =
  | { type: "text"; text: string }
  | { type: "flex"; altText: string; contents: Record<string, unknown> };

export async function replyToLine(replyToken: string, text: string): Promise<void> {
  await replyToLineMessages(replyToken, [{ type: "text", text: text.slice(0, 4900) }]);
}

export async function replyToLineMessages(replyToken: string, messages: LineMessage[]): Promise<void> {
  const context = lineWebhookContext.getStore();
  const canPush = context?.replyToken === replyToken && !context.replyAccepted && context.replyTo;
  if (canPush && Date.now() - context.receivedAtMs >= 50_000) {
    await pushDelayedReply(canPush, messages);
    context.replyAccepted = true;
    return;
  }

  const startedAt = Date.now();
  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${LINE_CHANNEL_ACCESS_TOKEN.value()}`
    },
    signal: AbortSignal.timeout(8_000),
    body: JSON.stringify({
      replyToken,
      messages
    })
  });

  logLineStage("line-reply", startedAt, { httpStatus: res.status, requestId: res.headers.get("x-line-request-id") });
  if (res.ok) {
    if (context?.replyToken === replyToken) context.replyAccepted = true;
    return;
  }
  const error = await res.text();
  if (canPush && res.status === 400 && /invalid reply token/i.test(error)) {
    await pushDelayedReply(canPush, messages);
    context.replyAccepted = true;
    return;
  }
  throw new Error(`LINE reply failed: ${res.status} ${error}`);
}

async function pushDelayedReply(userId: string, messages: LineMessage[]): Promise<void> {
  const startedAt = Date.now();
  const status = await pushMessages(userId, messages);
  logLineStage("line-delayed-push", startedAt, { httpStatus: status });
}

export async function pushMessage(userId: string, text: string): Promise<void> {
  const res = await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${LINE_CHANNEL_ACCESS_TOKEN.value()}`
    },
    body: JSON.stringify({
      to: userId,
      messages: [{ type: "text", text: text.slice(0, 4900) }]
    })
  });

  if (!res.ok) {
    throw new Error(`LINE push failed: ${res.status} ${await res.text()}`);
  }
}

export async function pushMessages(userId: string, messages: LineMessage[]): Promise<number> {
  const res = await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${LINE_CHANNEL_ACCESS_TOKEN.value()}`
    },
    signal: AbortSignal.timeout(8_000),
    body: JSON.stringify({ to: userId, messages })
  });

  if (!res.ok) {
    throw new Error(`LINE push failed: ${res.status} ${await res.text()}`);
  }
  return res.status;
}

export async function downloadLineContent(messageId: string): Promise<{ base64: string; mimeType: string }> {
  const startedAt = Date.now();
  const res = await fetch(`https://api-data.line.me/v2/bot/message/${messageId}/content`, {
    headers: {
      "Authorization": `Bearer ${LINE_CHANNEL_ACCESS_TOKEN.value()}`
    },
    signal: AbortSignal.timeout(10_000)
  });

  if (!res.ok) {
    logLineStage("line-download", startedAt, { httpStatus: res.status });
    throw new Error(`LINE content download failed: ${res.status} ${await res.text()}`);
  }

  const mimeType = res.headers.get("content-type")?.split(";")[0] || "image/jpeg";
  const buffer = Buffer.from(await res.arrayBuffer());
  logLineStage("line-download", startedAt, { httpStatus: res.status, bytes: buffer.length, mimeType });
  return {
    base64: buffer.toString("base64"),
    mimeType
  };
}

export async function getLineProfile(userId: string): Promise<{ displayName: string }> {
  const res = await fetch(`https://api.line.me/v2/bot/profile/${userId}`, {
    headers: {
      "Authorization": `Bearer ${LINE_CHANNEL_ACCESS_TOKEN.value()}`
    }
  });

  if (!res.ok) {
    return { displayName: "Member" };
  }

  const profile = await res.json() as { displayName?: string };
  return { displayName: profile.displayName || "Member" };
}

export async function showLoadingAnimation(chatId: string, seconds: number): Promise<void> {
  try {
    await fetch("https://api.line.me/v2/bot/chat/loading/start", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${LINE_CHANNEL_ACCESS_TOKEN.value()}`
      },
      signal: AbortSignal.timeout(1_500),
      body: JSON.stringify({
        chatId,
        loadingSeconds: Math.max(5, Math.min(60, seconds))
      })
    });
  } catch {
    // Loading animation is nice-to-have; reply flow must continue if LINE ignores it.
  }
}
