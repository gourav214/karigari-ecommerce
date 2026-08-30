import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Cookie-aware server client for use in Server Components / layouts that
 * only need to READ the current auth session. Uses the getAll/setAll
 * cookie interface (the current @supabase/ssr API for the App Router —
 * an earlier get/set/remove trio was superseded by this, and package.json
 * pins a version range broad enough that guessing wrong here risked a
 * real build failure). setAll is a no-op here because Server Components
 * genuinely can't write cookies — only Route Handlers and Server Actions
 * can, which is what createRouteHandlerSupabase() below is for.
 */
export function createServerSupabase() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {
          // Intentionally empty — see comment above.
        }
      }
    }
  );
}

/**
 * Full read/write cookie client for app/api/**\/route.ts Route Handlers —
 * this is the one login and logout actually need, since setting/clearing
 * the auth session cookie is only possible where cookies() supports
 * mutation, which Server Components don't allow.
 */
export function createRouteHandlerSupabase() {
  const cookieStore = cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        }
      }
    }
  );
}
