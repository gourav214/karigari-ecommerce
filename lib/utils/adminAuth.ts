import { createRouteHandlerSupabase } from "@/lib/supabase/server";

/**
 * Auth gate for /api/admin/* routes — verifies a real Supabase Auth
 * session (set by /api/admin/login via supabase.auth.signInWithPassword)
 * rather than the earlier custom single-shared-password + HMAC cookie
 * scheme. Supabase's own session handling is what this replaces custom
 * code with — battle-tested, and it removes an entire class of bugs the
 * hand-rolled version had (a session check that could hang forever with
 * no timeout was one of them).
 *
 * There's no separate "admin" role table — anyone who successfully signs
 * in via Supabase Auth is treated as an admin. That's safe as long as
 * nothing in this app lets a customer create a Supabase Auth account
 * themselves (nothing does — the storefront's cart/wishlist/orders all
 * use the anonymous session-ID pattern in lib/utils/session.ts, not
 * Supabase Auth, and there is no public signup route). The only way
 * anyone gets a Supabase Auth account at all is you creating one by hand
 * in the Supabase dashboard — see SUPABASE_SETUP.md.
 *
 * For a second layer of restriction (e.g. if you ever add other
 * Supabase-authenticated features and don't want every account able to
 * reach /admin), set ADMIN_ALLOWED_EMAILS to a comma-separated allowlist;
 * leaving it unset allows any authenticated user, which is the default.
 */
export async function isAuthorizedAdmin(): Promise<boolean> {
  const supabase = createRouteHandlerSupabase();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user || !user.email) return false;

  const allowlist = process.env.ADMIN_ALLOWED_EMAILS;
  if (!allowlist) return true;

  const allowedEmails = allowlist.split(",").map((e) => e.trim().toLowerCase());
  return allowedEmails.includes(user.email.toLowerCase());
}
