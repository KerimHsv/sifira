import { Transaction } from "./types";

export interface IncomingWebhookTx extends Transaction {
  source: "apple_pay" | "android_sms" | "webhook";
  receivedAt: string;
}

const globalForWebhook = globalThis as unknown as {
  __sifiraWebhookInbox?: Map<string, IncomingWebhookTx[]>;
};

function getStore(): Map<string, IncomingWebhookTx[]> {
  if (!globalForWebhook.__sifiraWebhookInbox) {
    globalForWebhook.__sifiraWebhookInbox = new Map<
      string,
      IncomingWebhookTx[]
    >();
  }
  return globalForWebhook.__sifiraWebhookInbox;
}

export function enqueueWebhookTransaction(
  userId: string,
  tx: IncomingWebhookTx
): void {
  const store = getStore();
  const list = store.get(userId) || [];
  // Keep latest 50 pending items per user
  const updated = [tx, ...list].slice(0, 50);
  store.set(userId, updated);
}

export function peekWebhookTransactions(userId: string): IncomingWebhookTx[] {
  const store = getStore();
  return store.get(userId) || [];
}

export function drainWebhookTransactions(userId: string): IncomingWebhookTx[] {
  const store = getStore();
  const items = store.get(userId) || [];
  store.set(userId, []);
  return items;
}
