import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { getWishlist, toggleWishlistItem } from "@/lib/api/wishlist";

const schema = z.object({ sessionId: z.string(), productId: z.string().uuid() });

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!isValidSessionId(sessionId)) {
    return NextResponse.json({ error: "Missing or invalid sessionId" }, { status: 400 });
  }

  try {
    const items = await getWishlist(sessionId);
    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Could not load wishlist" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const result = await toggleWishlistItem(parsed.data.sessionId, parsed.data.productId);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Could not update wishlist" }, { status: 500 });
  }
}
