import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { clearCart } from "@/lib/api/cart";

const schema = z.object({ sessionId: z.string() });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await clearCart(parsed.data.sessionId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not clear cart" }, { status: 500 });
  }
}
