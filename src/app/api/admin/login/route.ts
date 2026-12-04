import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  checkLoginRateLimit,
  clearFailedLogins,
  createSessionToken,
  recordFailedLogin,
  verifyAdminCredentials,
} from "@/lib/auth";
import { getClientIpKey } from "@/lib/http";

export async function POST(req: NextRequest) {
  const ipKey = getClientIpKey(req);
  const rate = checkLoginRateLimit(ipKey);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many login attempts. Please retry in ${rate.retryAfterSeconds ?? 60} seconds.`,
      },
      { status: 429 }
    );
  }

  const body = (await req.json().catch(() => null)) as Record<
    string,
    unknown
  > | null;
  const username = typeof body?.username === "string" ? body.username : "";
  const password = typeof body?.password === "string" ? body.password : "";

  const result = verifyAdminCredentials(username, password);
  if (!result.ok) {
    recordFailedLogin(ipKey);
    return NextResponse.json(
      { error: result.error ?? "Invalid credentials." },
      { status: 401 }
    );
  }

  clearFailedLogins(ipKey);
  const token = createSessionToken(username.trim());
  const res = NextResponse.json({ ok: true, username: username.trim() });
  res.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return res;
}
