import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("reviews")
    .select("*, products(name, slug)")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: "Could not load reviews" }, { status: 500 });
  return NextResponse.json({ reviews: data });
}
