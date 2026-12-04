import { NextRequest, NextResponse } from "next/server";
import { listPublicEvents } from "@/lib/repository";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const upcomingOnly = searchParams.get("upcoming") === "1";
    const limitParam = Number.parseInt(searchParams.get("limit") ?? "100", 10);
    const limit = Number.isFinite(limitParam) ? limitParam : 100;

    const events = await listPublicEvents({ upcomingOnly, limit });
    return NextResponse.json({ events });
  } catch (error) {
    console.error("GET /api/events error:", error);
    return NextResponse.json(
      { error: "Unable to load events right now." },
      { status: 500 }
    );
  }
}
