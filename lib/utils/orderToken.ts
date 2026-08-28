import { createHmac, timingSafeEqual } from "crypto";

/**
 * Order confirmation pages/API were reachable by anyone who had (or
 * guessed, or found in a browser history, or had forwarded to them) the
 * order's UUID — no ownership check at all, which exposed the customer's
 * name, phone, address, and full order contents. This token closes that:
 * it's issued once, at order-creation time, and required on every
 * subsequent read of that order.
 *
 * Signed with a key derived from SUPABASE_SERVICE_ROLE_KEY rather than a
 * new dedicated secret — that key is already server-only and never
 * shipped to the client, so this adds no new required env var and no new
 * secret to leak.
 */
function tokenKey(): Buffer {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createHmac("sha256", secret).update("karigari-order-access-v1").digest();
}

export function createOrderToken(orderId: string): string {
  return createHmac("sha256", tokenKey()).update(orderId).digest("hex");
}

export function verifyOrderToken(orderId: string, token: string | null | undefined): boolean {
  if (!token || !process.env.SUPABASE_SERVICE_ROLE_KEY) return false;
  const expected = createOrderToken(orderId);
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
