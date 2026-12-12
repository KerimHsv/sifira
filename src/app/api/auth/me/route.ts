import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, parseSessionToken } from "@/lib/auth";

export async function GET() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  const user = parseSessionToken(token);
  return NextResponse.json({ user });
}
