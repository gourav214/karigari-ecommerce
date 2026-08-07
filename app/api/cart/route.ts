import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { getCart, addOrUpdateCartItem, removeCartItem } from "@/lib/api/cart";

const addSchema = z.object({
  sessionId: z.string(),
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(50),
  variant: z.object({ color: z.string().optional(), size: z.string().optional() }).optional()
});

const removeSchema = z.object({
  sessionId: z.string(),
  cartItemId: z.string().uuid()
});

export async function GET(request: Request) {
  const sessionId = new URL(request.url).searchParams.get("sessionId");
  if (!isValidSessionId(sessionId)) {
    return NextResponse.json({ error: "Missing or invalid sessionId" }, { status: 400 });
  }

  try {
    const cart = await getCart(sessionId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not load cart" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = addSchema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await addOrUpdateCartItem(
      parsed.data.sessionId,
      parsed.data.productId,
      parsed.data.quantity,
      parsed.data.variant
    );
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not update cart" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = removeSchema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const cart = await removeCartItem(parsed.data.sessionId, parsed.data.cartItemId);
    return NextResponse.json({ cart });
  } catch {
    return NextResponse.json({ error: "Could not remove item" }, { status: 500 });
  }
}
