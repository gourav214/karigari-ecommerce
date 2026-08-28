import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

/**
 * Self-diagnosis endpoint — visit /api/health in a browser (no auth
 * needed; it reports table/env status only, never row contents).
 *
 * Built specifically because "Add to Bag doesn't work" turned out, across
 * several rounds of debugging, to be nearly impossible to root-cause from
 * static code review alone — the code paths check out, but a live
 * environment issue (missing env vars, migrations never run against the
 * real database) produces the exact same "nothing happens" symptom from
 * the outside. This checks the things that would cause that, directly,
 * and reports which one.
 */
export async function GET() {
  const envStatus = {
    NEXT_PUBLIC_SUPABASE_URL: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL),
    NEXT_PUBLIC_SUPABASE_ANON_KEY: Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    SUPABASE_SERVICE_ROLE_KEY: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
    ADMIN_PASSWORD: Boolean(process.env.ADMIN_PASSWORD),
    NEXT_PUBLIC_WHATSAPP_NUMBER: Boolean(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER)
  };

  const missingEnv = Object.entries(envStatus)
    .filter(([, present]) => !present)
    .map(([key]) => key);

  if (missingEnv.length > 0) {
    return NextResponse.json(
      {
        ok: false,
        step: "environment variables",
        problem: `Missing: ${missingEnv.join(", ")}`,
        fix: "Copy .env.example to .env.local, fill in the real values (see README.md §1), then restart `npm run dev` — env var changes require a full restart, not just a browser refresh.",
        envStatus
      },
      { status: 500 }
    );
  }

  // Required tables, and roughly why each matters for what's currently
  // reported broken. A table that doesn't exist means either
  // supabase/schema.sql or supabase/migrations/*.sql was never run.
  const requiredTables = [
    { table: "products", from: "schema.sql" },
    { table: "categories", from: "schema.sql" },
    { table: "reviews", from: "schema.sql" },
    { table: "carts", from: "migrations/20260724_ecommerce.sql — needed for Add to Bag" },
    { table: "cart_items", from: "migrations/20260724_ecommerce.sql — needed for Add to Bag" },
    { table: "wishlists", from: "migrations/20260724_ecommerce.sql — needed for the wishlist heart" },
    { table: "orders", from: "migrations/20260724_ecommerce.sql — needed for checkout" }
  ];

  let supabase;
  try {
    supabase = createAdminSupabase();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        step: "Supabase client",
        problem: "Could not create a Supabase client with the configured keys.",
        fix: "Double-check NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local against Project Settings → API in your Supabase dashboard — a typo or an extra space is the usual cause."
      },
      { status: 500 }
    );
  }

  const results: Record<string, { ok: boolean; error?: string }> = {};
  for (const { table } of requiredTables) {
    const { error } = await supabase.from(table).select("id", { head: true, count: "exact" });
    results[table] = { ok: !error, error: error?.message };
  }

  const missingTables = requiredTables.filter((t) => !results[t.table].ok);

  if (missingTables.length > 0) {
    return NextResponse.json(
      {
        ok: false,
        step: "database tables",
        problem: `${missingTables.length} required table(s) are missing or unreachable.`,
        missingTables: missingTables.map((t) => ({ table: t.table, needsFile: t.from, error: results[t.table].error })),
        fix: "Open your Supabase project → SQL Editor, and run each file listed above (in the order given) that you haven't run yet. See README.md §1 for the full ordered list.",
        allResults: results
      },
      { status: 500 }
    );
  }

  const { count: productCount } = await supabase.from("products").select("id", { count: "exact", head: true });

  return NextResponse.json({
    ok: true,
    step: "all checks passed",
    summary: `Environment variables are set, and all ${requiredTables.length} required tables exist and are reachable.`,
    productCount,
    note:
      productCount === 0
        ? "Your products table is empty — run supabase/seed.sql if you haven't yet, or Add to Bag will correctly have nothing to add."
        : "If Add to Bag/Wishlist still don't work after this, the problem is no longer setup — it's a real bug, and I'll need the browser console error to find it."
  });
}
