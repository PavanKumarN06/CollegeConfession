import { NextRequest, NextResponse } from "next/server";
import { parseEventRequest } from "@/lib/event-request";
import { requireAdminApi } from "@/lib/http";
import {
  deleteEventByAdmin,
  getAdminEventById,
  updateEventByAdmin,
} from "@/lib/repository";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await getAdminEventById(id);
    if (!existing) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }

    const parsed = await parseEventRequest(req);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: parsed.error },
        { status: parsed.status }
      );
    }

    const result = await updateEventByAdmin(id, parsed.data.input, {
      newPoster: parsed.data.posterFile,
      removePoster: parsed.data.removePoster,
    });
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json({ event: result.event });
  } catch (error) {
    console.error("PATCH /api/admin/events/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update event." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const deleted = await deleteEventByAdmin(id);
    if (!deleted) {
      return NextResponse.json({ error: "Event not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/events/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete event." },
      { status: 500 }
    );
  }
}
