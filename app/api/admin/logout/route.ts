import { NextResponse } from "next/server";
import { createRouteHandlerSupabase } from "@/lib/supabase/server";

export async function POST() {
  const supabase = createRouteHandlerSupabase();
  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
