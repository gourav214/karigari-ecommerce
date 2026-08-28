import { createClient } from "@supabase/supabase-js";

/**
 * Forces every Supabase request through this client to bypass Next.js's
 * Data Cache. supabase-js makes its HTTP calls with `fetch` internally —
 * in a Next.js Route Handler or Server Component, that's Next's *patched*
 * global fetch, which caches requests by default. That's invisible from
 * here (there's no `fetch()` call in this codebase to attach `{ cache:
 * "no-store" }` to — it happens inside the library), and it means two
 * reads of the same row moments apart, one right after writing it, could
 * silently disagree: the second one serving a cached response from
 * before the write. That's exactly the failure a live test caught in
 * wishlist toggling — this is the fix, applied to every Supabase client
 * in the project so it can't recur anywhere else that hasn't been hit yet.
 */
function uncachedFetch(input: RequestInfo | URL, init?: RequestInit) {
  return fetch(input, { ...init, cache: "no-store" });
}

/**
 * Server-only client using the service_role key. This bypasses Row Level
 * Security, so it must NEVER be imported from a "use client" component —
 * only from Server Components (page.tsx without "use client") or route
 * handlers under app/api/**\/route.ts, since those never ship to the browser.
 */
export function createAdminSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false }, global: { fetch: uncachedFetch } }
  );
}
