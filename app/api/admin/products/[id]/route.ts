import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

const EDITABLE_FIELDS = ["images", "price", "original_price", "in_stock", "is_featured", "is_bestseller", "is_new"] as const;

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const updates: Record<string, unknown> = {};
  for (const field of EDITABLE_FIELDS) {
    if (field in body) updates[field] = body[field];
  }
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No editable fields provided" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", params.id)
    .select("*, categories(*)")
    .single();

  if (error) return NextResponse.json({ error: "Could not update product" }, { status: 500 });
  return NextResponse.json({ product: data });
}
