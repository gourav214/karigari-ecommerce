import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Cookie-aware server client — NOT currently used anywhere in this
 * codebase (see lib/supabase/public.ts for why: there's no Supabase Auth
 * here yet, and calling cookies() unnecessarily forces a page out of
 * static rendering). Kept for when real user accounts/sessions are added
 * — that's the point at which a page would need to read an auth cookie,
 * and this is the client for that. Until then, use createPublicSupabase().
 */
export function createServerSupabase() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        }
      }
    }
  );
}
