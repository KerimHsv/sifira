import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createWebhookToken,
  parseSessionToken,
} from "@/lib/auth";

export async function GET() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);
  const userId = user?.id || "guest";

  const webhookToken = createWebhookToken(userId);
  return NextResponse.json({
    userId,
    isAuthenticated: Boolean(user),
    token: webhookToken,
  });
}
