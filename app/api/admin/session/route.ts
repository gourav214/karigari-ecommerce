import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";

// Cheap endpoint for the client to check "is my session still valid" on
// mount, without hitting a real data route (and its DB queries) just to
// find out.
export async function GET(request: Request) {
  return NextResponse.json({ authenticated: isAuthorizedAdmin(request) });
}
