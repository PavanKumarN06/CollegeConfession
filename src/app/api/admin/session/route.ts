import { NextResponse } from "next/server";
import { getAdminSession, getAuthConfig } from "@/lib/auth";

export async function GET() {
  const cfg = getAuthConfig();
  const session = await getAdminSession();
  return NextResponse.json({
    configured: cfg.configured,
    authenticated: Boolean(session),
    username: session?.username ?? null,
  });
}
