import { createClient } from "@supabase/supabase-js";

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
    { auth: { persistSession: false } }
  );
}
