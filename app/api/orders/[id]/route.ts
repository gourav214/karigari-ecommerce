import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/api/orders";
import { verifyOrderToken } from "@/lib/utils/orderToken";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const token = new URL(request.url).searchParams.get("token");
  if (!verifyOrderToken(params.id, token)) {
    // Same response whether the order doesn't exist or the token is wrong —
    // don't let this endpoint confirm which UUIDs are real orders.
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const order = await getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ order });
}
