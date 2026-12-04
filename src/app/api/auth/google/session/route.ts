import { NextResponse } from "next/server";
import {
  getGoogleOAuthConfig,
  getGoogleVisitorSession,
  VISITOR_COOKIE_NAME,
} from "@/lib/google-oauth";

export async function GET() {
  const cfg = getGoogleOAuthConfig();
  const user = await getGoogleVisitorSession();
  return NextResponse.json({
    configured: cfg.configured,
    signedIn: Boolean(user),
    user,
  });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(VISITOR_COOKIE_NAME);
  return res;
}
