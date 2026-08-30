import { NextResponse } from "next/server";
import { z } from "zod";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

const schema = z.object({ is_verified: z.boolean() });
const idSchema = z.string().uuid();

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!idSchema.safeParse(params.id).success) {
    return NextResponse.json({ error: "Invalid review id" }, { status: 400 });
  }
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update" }, { status: 400 });
  }

  const supabase = createAdminSupabase();
  const { error } = await supabase.from("reviews").update(parsed.data).eq("id", params.id);
  if (error) return NextResponse.json({ error: "Could not update review" }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  if (!(await isAuthorizedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!idSchema.safeParse(params.id).success) {
    return NextResponse.json({ error: "Invalid review id" }, { status: 400 });
  }
  const supabase = createAdminSupabase();
  const { error } = await supabase.from("reviews").delete().eq("id", params.id);
  if (error) return NextResponse.json({ error: "Could not delete review" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
