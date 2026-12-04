import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/http";
import { getStorageStats, listAdminSubmissions } from "@/lib/repository";
import { getSocialPlatformsStatus } from "@/lib/social";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") ?? "all";
    const q = searchParams.get("q") ?? "";

    const [submissions, stats] = await Promise.all([
      listAdminSubmissions(status, q),
      getStorageStats(),
    ]);

    return NextResponse.json({
      submissions,
      stats,
      socialPlatforms: getSocialPlatformsStatus(),
    });
  } catch (error) {
    console.error("GET /api/admin/submissions error:", error);
    return NextResponse.json(
      { error: "Unable to load submissions." },
      { status: 500 }
    );
  }
}
