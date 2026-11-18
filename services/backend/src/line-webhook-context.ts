import { AsyncLocalStorage } from "node:async_hooks";

type LineWebhookContext = {
  eventKey: string;
  receivedAtMs: number;
  replyToken: string;
  replyTo?: string;
  replyAccepted?: boolean;
};

export const lineWebhookContext = new AsyncLocalStorage<LineWebhookContext>();

export function logLineStage(stage: string, startedAt: number, fields: Record<string, unknown> = {}): void {
  const context = lineWebhookContext.getStore();
  if (!context) return;
  console.info(JSON.stringify({
    event: "line-webhook-stage",
    eventKey: context.eventKey,
    stage,
    durationMs: Date.now() - startedAt,
    sinceReceiptMs: Date.now() - context.receivedAtMs,
    ...fields
  }));
}
