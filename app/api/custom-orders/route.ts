import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email(),
  phone: z.string().min(6).max(20),
  productType: z.string().max(80).optional(),
  description: z.string().min(1).max(2000),
  budget: z.coerce.number().optional(),
  neededBy: z.string().optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase.from("inquiries").insert({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    product_type: parsed.data.productType,
    description: parsed.data.description,
    budget: parsed.data.budget,
    needed_by: parsed.data.neededBy || null
  });

  if (error) {
    return NextResponse.json({ error: "Could not save inquiry" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
