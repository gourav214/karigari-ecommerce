import { NextResponse } from "next/server";
import { z } from "zod";
import { getReviewsForProduct, createReview } from "@/lib/api/reviews";

const postSchema = z.object({
  productId: z.string().uuid(),
  name: z.string().min(1).max(120),
  rating: z.number().int().min(1).max(5),
  text: z.string().min(1).max(1000)
});

export async function GET(request: Request) {
  const productId = new URL(request.url).searchParams.get("productId");
  if (!productId || !z.string().uuid().safeParse(productId).success) {
    return NextResponse.json({ error: "Missing or invalid productId" }, { status: 400 });
  }

  try {
    const result = await getReviewsForProduct(productId);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Could not load reviews" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = postSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  try {
    await createReview(parsed.data);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not save review" }, { status: 500 });
  }
}
