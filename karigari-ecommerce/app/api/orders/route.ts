import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidSessionId } from "@/lib/utils/session";
import { createOrderFromCart } from "@/lib/api/orders";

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
  deliveryDate: z.string().optional(),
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
    return NextResponse.json({ order, whatsappUrl });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
