import { createHmac, timingSafeEqual } from "crypto";

/**
 * Signed, time-limited admin session tokens — used instead of ever storing
 * or re-sending the raw ADMIN_PASSWORD after the initial login request.
 *
 * A token is `${expiryEpochSeconds}.${signatureHex}`. The signature is an
 * HMAC-SHA256 over the expiry, keyed with a value derived from
 * ADMIN_PASSWORD (never the password itself) — so even if a token leaked,
 * it reveals nothing about the password, and it stops working the moment
 * ADMIN_PASSWORD is rotated.
 */
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

function sessionKey(): Buffer {
  const secret = process.env.ADMIN_PASSWORD ?? "";
  return createHmac("sha256", secret).update("karigari-admin-session-v1").digest();
}

export function createSessionToken(): string {
  const expires = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const signature = createHmac("sha256", sessionKey()).update(String(expires)).digest("hex");
  return `${expires}.${signature}`;
}

export function verifySessionToken(token: string | null | undefined): boolean {
  if (!token || !process.env.ADMIN_PASSWORD) return false;
  const [expiresStr, signature] = token.split(".");
  if (!expiresStr || !signature) return false;

  const expires = Number(expiresStr);
  if (!Number.isFinite(expires) || expires < Date.now() / 1000) return false;

  const expected = createHmac("sha256", sessionKey()).update(expiresStr).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export const ADMIN_SESSION_COOKIE = "karigari_admin_session";
