import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { createOrderFromCart } from "@/lib/api/orders";
import { createOrderToken } from "@/lib/utils/orderToken";

const schema = z.object({
  sessionId: z.string(),
  customerName: z.string().min(1).max(120),
  customerPhone: z.string().min(6).max(20),
  customerEmail: z.string().email().optional(),
  address: z
    .object({
      line1: z.string().min(1),
      line2: z.string().optional(),
      city: z.string().min(1),
      state: z.string().min(1),
      pincode: z.string().min(4).max(10)
    })
    .optional(),
  deliveryDate: z
    .string()
    .optional()
    .refine((v) => !v || v >= new Date().toISOString().slice(0, 10), {
      message: "Delivery date can't be in the past"
    }),
  giftWrap: z.boolean().optional(),
  specialInstructions: z.string().max(1000).optional()
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success || !isValidSessionId(parsed.data.sessionId)) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    const { order, whatsappUrl } = await createOrderFromCart(parsed.data);
    return NextResponse.json({ order, whatsappUrl, orderToken: createOrderToken(order.id) });
  } catch (err) {
    // Only forward messages we know are safe, user-facing business errors
    // (thrown deliberately in createOrderFromCart) — anything else could be
    // a raw DB/system error, which shouldn't reach the client verbatim.
    const SAFE_MESSAGES = new Set(["Cart is empty"]);
    const message =
      err instanceof Error && SAFE_MESSAGES.has(err.message) ? err.message : "Could not create your order. Please try again.";
    if (!(err instanceof Error && SAFE_MESSAGES.has(err.message))) {
      console.error("[POST /api/orders]", err);
    }
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
