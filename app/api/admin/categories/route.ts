import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const supabase = createAdminSupabase();
  const { data, error } = await supabase.from("categories").select("*").order("sort_order");
  if (error) return NextResponse.json({ error: "Could not load categories" }, { status: 500 });
  return NextResponse.json({ categories: data });
}
