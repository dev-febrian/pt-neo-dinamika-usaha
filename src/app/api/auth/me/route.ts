import { NextResponse } from "next/server";
import { getCurrentAdminSession } from "@/lib/security/session";

export async function GET() {
  const user = await getCurrentAdminSession();
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, user });
}
