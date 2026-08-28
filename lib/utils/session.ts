import { z } from "zod";

/**
 * Anonymous cart/wishlist ownership is keyed by a client-generated
 * sessionId (see lib/utils/getClientSessionId.ts), passed explicitly in
 * every cart/wishlist/order request rather than relying on cookies —
 * this keeps the same "no auth yet" pattern the custom-orders and
 * contact forms already use, and works the same on a first-party
 * domain or behind a CDN.
 *
 * The client always generates this with crypto.randomUUID(), so it's
 * unguessable in practice — but the server previously only checked its
 * length, not that it was actually a UUID. Tightened to require the real
 * shape: cheap, and rejects malformed input earlier with a clearer error.
 */
export function isValidSessionId(sessionId: unknown): sessionId is string {
  return z.string().uuid().safeParse(sessionId).success;
}
