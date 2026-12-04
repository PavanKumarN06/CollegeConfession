import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getEventPosterBinary } from "@/lib/repository";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const adminSession = await getAdminSession();
    const poster = await getEventPosterBinary(id, Boolean(adminSession));

    if (!poster) {
      return NextResponse.json({ error: "Poster not found." }, { status: 404 });
    }

    return new NextResponse(Buffer.from(poster.data), {
      status: 200,
      headers: {
        "Content-Type": poster.mime,
        "Content-Length": String(poster.data.byteLength),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("GET /api/events/[id]/poster error:", error);
    return NextResponse.json(
      { error: "Unable to load poster." },
      { status: 500 }
    );
  }
}
