import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/api/orders";

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const order = await getOrderById(params.id);
  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  return NextResponse.json({ order });
}
