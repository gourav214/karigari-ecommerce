import { NextResponse } from "next/server";
import { isAuthorizedAdmin } from "@/lib/utils/adminAuth";

// Cheap endpoint for the client to check "is my session still valid" on
// mount, without hitting a real data route (and its DB queries) just to
// find out.
export async function GET() {
  return NextResponse.json({ authenticated: await isAuthorizedAdmin() });
}
