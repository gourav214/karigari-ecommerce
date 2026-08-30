import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

// .partial() — every field optional, since the Products tab saves one
// changed field at a time (a price edit shouldn't require re-sending images).
const imageUrl = z
  .string()
  .max(2048)
  .refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), {
    message: "Each image must be a root-relative path (/images/...) or an http(s) URL"
  });

const schema = z
  .object({
    name: z.string().trim().min(1).max(200),
    category_id: z.string().uuid().nullable(),
    description: z.string().trim().max(5000),
    pricing_model: z.enum(["fixed", "made_to_order", "custom_quote"]),
    delivery_timeline: z.string().trim().max(200),
    materials: z.array(z.string().trim().max(100)).max(20),
    colors: z.array(z.string().trim().max(50)).max(20),
    sizes: z.array(z.string().trim().max(50)).max(20),
    features: z.array(z.string().trim().max(200)).max(20),
    care_instructions: z.string().trim().max(2000).nullable(),
    images: z.array(imageUrl).max(10),
    price: z.number().positive().max(10_000_000).nullable(),
    original_price: z.number().positive().max(10_000_000).nullable(),
    in_stock: z.boolean(),
    is_featured: z.boolean(),
    is_bestseller: z.boolean(),
    is_new: z.boolean(),
    is_handmade: z.boolean(),
    is_customizable: z.boolean()
  })
  .partial()
  .refine((body) => Object.keys(body).length > 0, { message: "No editable fields provided" });

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!z.string().uuid().safeParse(params.id).success) {
    return NextResponse.json({ error: "Invalid product id" }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update" },
      { status: 400 }
    );
  }

  const supabase = createAdminSupabase();
  const { data, error } = await supabase
    .from("products")
    .update(parsed.data)
    .eq("id", params.id)
    .select("*, categories(*)")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Could not update product" }, { status: 500 });
  }

  return NextResponse.json({ product: data });
}
