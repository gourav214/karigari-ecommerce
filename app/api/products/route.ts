import { NextResponse } from "next/server";
import { createPublicSupabase } from "@/lib/supabase/public";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ids = searchParams.get("ids")?.split(",") || [];
  if (ids.length === 0) return NextResponse.json({ products: [] });
  const supabase = createPublicSupabase();
  const { data } = await supabase
    .from("products")
    .select("id, slug, name, images, price, pricing_model")
    .in("id", ids)
    .eq("in_stock", true);
  return NextResponse.json({ products: data || [] });
}