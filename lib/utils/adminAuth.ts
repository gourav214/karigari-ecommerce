import { verifySessionToken, ADMIN_SESSION_COOKIE } from "./adminSession";

/**
 * Auth gate for /api/admin/* routes. Checks the signed, HttpOnly session
 * cookie set by /api/admin/login — the raw ADMIN_PASSWORD itself only
 * ever crosses the wire once, at login, and is never stored in
 * JS-accessible storage or re-sent on every request after that.
 */
export function isAuthorizedAdmin(request: Request): boolean {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const match = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  const token = match?.slice(ADMIN_SESSION_COOKIE.length + 1);
  return verifySessionToken(token);
}
