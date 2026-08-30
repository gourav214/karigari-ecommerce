import { NextResponse } from "next/server";
import { z } from "zod";
import { createRouteHandlerSupabase } from "@/lib/supabase/server";

const schema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(256)
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password" }, { status: 400 });
  }

  const supabase = createRouteHandlerSupabase();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password
  });

  if (error) {
    // Same generic message regardless of the specific reason — don't
    // reveal whether an account exists for a given email.
    return NextResponse.json({ error: "Incorrect email or password" }, { status: 401 });
  }

  // The Supabase client above already wrote the session cookie via the
  // route-handler cookie adapter — nothing else to do here.
  return NextResponse.json({ ok: true });
}
