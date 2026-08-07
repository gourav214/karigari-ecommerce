import { createClient } from "@supabase/supabase-js";

/**
 * The default client for reading public data: products, categories, blog
 * posts. Deliberately NOT cookie-based.
 *
 * Why this matters: this app has no Supabase Auth anywhere (every visitor
 * is anonymous, identified only by a client-generated sessionId used for
 * cart/wishlist — see lib/utils/getClientSessionId.ts). The cookie-based
 * client in ./server.ts exists for a future where real user sessions are
 * added, but using it today has a real cost: merely calling Next's
 * cookies() inside a Server Component silently opts that route out of
 * static rendering into full per-request SSR — which defeats the
 * `revalidate` ISR caching declared on nearly every page, and means an
 * uncached Supabase round-trip on every single page view instead of a
 * served-from-cache static page.
 *
 * It's also required (not just faster) inside generateStaticParams(),
 * which runs at build time before any request exists — calling cookies()
 * there throws outright rather than degrading gracefully.
 *
 * Use createServerSupabase() from ./server.ts only once/if real user
 * sessions exist and a page genuinely needs to read auth cookies.
 */
export function createPublicSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
