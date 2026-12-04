import { NextRequest, NextResponse } from "next/server";
import { parseEventRequest } from "@/lib/event-request";
import { requireAdminApi } from "@/lib/http";
import {
  createEventByAdmin,
  getStorageStats,
  listAdminEvents,
} from "@/lib/repository";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const [events, stats] = await Promise.all([
      listAdminEvents(),
      getStorageStats(),
    ]);
    return NextResponse.json({ events, stats });
  } catch (error) {
    console.error("GET /api/admin/events error:", error);
    return NextResponse.json(
      { error: "Unable to load events." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const parsed = await parseEventRequest(req);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: parsed.error },
        { status: parsed.status }
      );
    }

    const result = await createEventByAdmin(
      parsed.data.input,
      parsed.data.posterFile
    );
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ event: result.event }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/events error:", error);
    return NextResponse.json(
      { error: "Unable to create event." },
      { status: 500 }
    );
  }
}
