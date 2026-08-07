import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({
  email: z.string().email(),
  source: z.string().max(40).optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase
    .from("newsletter_subscribers")
    .upsert({ email: parsed.data.email, source: parsed.data.source ?? "website" }, { onConflict: "email" });

  if (error) {
    return NextResponse.json({ error: "Could not subscribe" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
