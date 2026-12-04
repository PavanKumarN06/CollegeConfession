import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "./auth";

export function getClientIpKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local-client";
}

export async function requireAdminApi(): Promise<
  | { ok: true; username: string }
  | { ok: false; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Admin authentication required." },
        { status: 401 }
      ),
    };
  }
  return { ok: true, username: session.username };
}
