import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  hashPassword,
} from "@/lib/auth";
import { getSessionCookieOptions } from "@/lib/security";

const STATE_COOKIE = "sifira_google_oauth_state";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const stateParam = url.searchParams.get("state") || "";
  const googleError = url.searchParams.get("error");

  const [returnedState, modeRaw] = stateParam.split(":");
  const fallbackPage = modeRaw === "login" ? "login" : "register";

  if (googleError || !code) {
    return NextResponse.redirect(
      `${origin}/${fallbackPage}?oauth_error=cancelled`
    );
  }

  const store = await cookies();
  const expectedState = store.get(STATE_COOKIE)?.value;
  if (!expectedState || !returnedState || expectedState !== returnedState) {
    return NextResponse.redirect(
      `${origin}/${fallbackPage}?oauth_error=invalid_state`
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(
      `${origin}/${fallbackPage}?oauth_error=not_configured`
    );
  }

  try {
    const redirectUri = `${origin}/api/auth/google/callback`;

    // 1. Exchange authorization code for access token
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = (await tokenRes.json()) as {
      access_token?: string;
      error?: string;
    };

    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(
        `${origin}/${fallbackPage}?oauth_error=token_failed`
      );
    }

    // 2. Fetch verified Google/Gmail user profile
    const profileRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    const profile = (await profileRes.json()) as {
      email?: string;
      name?: string;
      email_verified?: boolean;
    };

    const email = String(profile.email || "")
      .trim()
      .toLowerCase();
    const name =
      String(profile.name || "").trim() || email.split("@")[0] || "İstifadəçi";

    if (!email || profile.email_verified !== true) {
      return NextResponse.redirect(
        `${origin}/${fallbackPage}?oauth_error=no_email`
      );
    }

    // 3. Find or create user in PostgreSQL (with local fallback)
    let sessionUser = { id: `google-${Date.now()}`, name, email };
    const prisma = getPrisma();

    if (prisma) {
      try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
          sessionUser = {
            id: existing.id,
            name: existing.name,
            email: existing.email,
          };
        } else {
          // Random strong password hash for OAuth-only accounts
          const randomSecret = crypto.randomBytes(24).toString("base64url");
          const created = await prisma.user.create({
            data: {
              name,
              email,
              passwordHash: hashPassword(randomSecret),
            },
          });
          sessionUser = {
            id: created.id,
            name: created.name,
            email: created.email,
          };
        }
      } catch (dbErr) {
        console.error("Google OAuth DB error (fail-closed):", dbErr);
        return NextResponse.redirect(
          `${origin}/${fallbackPage}?oauth_error=server_error`
        );
      }
    }

    const sessionToken = createSessionToken(sessionUser);
    const res = NextResponse.redirect(`${origin}/app`);
    res.cookies.delete(STATE_COOKIE);
    res.cookies.set(
      SESSION_COOKIE_NAME,
      sessionToken,
      getSessionCookieOptions()
    );
    return res;
  } catch (err) {
    console.error("Google OAuth callback error:", err);
    return NextResponse.redirect(
      `${origin}/${fallbackPage}?oauth_error=server_error`
    );
  }
}
