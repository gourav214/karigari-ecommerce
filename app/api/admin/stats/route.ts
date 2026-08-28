import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  if (!isAuthorizedAdmin(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminSupabase();

  const [orders, inquiries, subscribers, pendingOrders] = await Promise.all([
    supabase.from("orders").select("id, total, status", { count: "exact" }),
    supabase.from("inquiries").select("id", { count: "exact", head: true }),
    supabase.from("newsletter_subscribers").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "pending")
  ]);

  // Cancelled orders were never fulfilled and shouldn't count as revenue —
  // this previously summed every order regardless of status.
  const totalRevenue = (orders.data ?? [])
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Number(o.total ?? 0), 0);

  return NextResponse.json({
    totalOrders: orders.count ?? 0,
    pendingOrders: pendingOrders.count ?? 0,
    totalRevenue,
    totalInquiries: inquiries.count ?? 0,
    newsletterSubscribers: subscribers.count ?? 0
  });
}
