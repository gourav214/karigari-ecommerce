/**
 * Anonymous cart/wishlist ownership is keyed by a client-generated
 * sessionId (see below for the client helper), passed explicitly in
 * every cart/wishlist/order request rather than relying on cookies —
 * this keeps the same "no auth yet" pattern the custom-orders and
 * contact forms already use, and works the same on a first-party
 * domain or behind a CDN.
 */
export function isValidSessionId(sessionId: unknown): sessionId is string {
  return typeof sessionId === "string" && sessionId.length >= 8 && sessionId.length <= 100;
}
