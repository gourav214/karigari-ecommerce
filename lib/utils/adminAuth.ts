/**
 * Minimal password gate for /api/admin/* routes, per the spec's
 * "simple password (environment variable)" requirement. This is
 * intentionally basic — fine for a single shop owner checking orders,
 * not a substitute for real auth if you add staff accounts later.
 */
export function isAuthorizedAdmin(request: Request): boolean {
  const provided = request.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && provided === expected;
}
