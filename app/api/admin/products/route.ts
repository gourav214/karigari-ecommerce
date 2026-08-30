import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { slugify } from "@/lib/utils/slugify";

export async function GET(request: Request) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("products")
    .select("*, categories(*)")
    .order("name");

  if (error) return NextResponse.json({ error: "Could not load products" }, { status: 500 });
  return NextResponse.json({ products: data });
}

const createSchema = z.object({
  name: z.string().trim().min(1).max(200),
  category_id: z.string().uuid().nullable(),
  description: z.string().trim().max(5000).default(""),
  pricing_model: z.enum(["fixed", "made_to_order", "custom_quote"]).default("fixed"),
  price: z.number().positive().max(10_000_000).nullable(),
  original_price: z.number().positive().max(10_000_000).nullable(),
  delivery_timeline: z.string().trim().max(200).default("7-10 days"),
  in_stock: z.boolean().default(true)
});

export async function POST(request: Request) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid product" }, { status: 400 });
  }

  const supabase = createAdminSupabase();

  // Slugs must be unique — start from the name, and if that's taken,
  // append -2, -3, etc. rather than failing the whole request.
  const baseSlug = slugify(parsed.data.name) || "product";
  let slug = baseSlug;
  for (let attempt = 2; attempt <= 50; attempt++) {
    const { data: existing } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
    if (!existing) break;
    slug = `${baseSlug}-${attempt}`;
  }

  const { data, error } = await supabase
    .from("products")
    .insert({
      ...parsed.data,
      slug,
      images: [],
      materials: [],
      colors: [],
      sizes: [],
      features: [],
      tags: [],
      is_handmade: true,
      is_customizable: false,
      is_featured: false,
      is_new: true,
      is_bestseller: false
    })
    .select("*, categories(*)")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not create product" }, { status: 500 });
  }
  return NextResponse.json({ product: data }, { status: 201 });
}
