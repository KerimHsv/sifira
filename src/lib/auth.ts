import crypto from "crypto";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

const COOKIE_NAME = "sifira_session";
const SECRET =
  process.env.AUTH_SECRET || "sifira-local-dev-secret-change-in-production";

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, key] = storedHash.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSessionToken(user: SessionUser): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 days
  const payload = Buffer.from(JSON.stringify({ ...user, exp })).toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function parseSessionToken(token?: string): SessionUser | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac("sha256", SECRET)
    .update(payload)
    .digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    if (typeof parsed?.exp === "number" && Date.now() > parsed.exp) {
      return null;
    }
    if (parsed?.id && parsed?.email && parsed?.name) {
      return {
        id: String(parsed.id),
        name: String(parsed.name),
        email: String(parsed.email),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE_NAME = COOKIE_NAME;

export function createWebhookToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId || "guest", scope: "tx_webhook" })
  ).toString("base64url");
  const sig = crypto
    .createHmac("sha256", `${SECRET}:webhook`)
    .update(payload)
    .digest("base64url")
    .slice(0, 22);
  return `sf_${payload}.${sig}`;
}

export function verifyWebhookToken(token?: string | null): string | null {
  if (!token || !token.startsWith("sf_")) return null;
  const raw = token.slice(3);
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;

  const expected = crypto
    .createHmac("sha256", `${SECRET}:webhook`)
    .update(payload)
    .digest("base64url")
    .slice(0, 22);

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    if (parsed?.scope === "tx_webhook" && typeof parsed?.uid === "string") {
      return parsed.uid;
    }
    return null;
  } catch {
    return null;
  }
}
