import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/http";
import {
  deleteSubmissionByAdmin,
  getAdminSubmissionById,
  getStorageSettings,
  updateSubmissionByAdmin,
} from "@/lib/repository";
import type { SubmissionStatus } from "@/lib/types";
import { normalizeText } from "@/lib/validation";

const VALID_STATUSES: ReadonlySet<SubmissionStatus> = new Set([
  "pending",
  "approved",
  "published",
  "rejected",
]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const existing = await getAdminSubmissionById(id);
    if (!existing) {
      return NextResponse.json(
        { error: "Submission not found." },
        { status: 404 }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const patch: {
      status?: SubmissionStatus;
      confessionText?: string;
      adminNotes?: string;
    } = {};

    if (body.status !== undefined) {
      const status = String(body.status) as SubmissionStatus;
      if (!VALID_STATUSES.has(status)) {
        return NextResponse.json(
          { error: "Invalid submission status." },
          { status: 400 }
        );
      }
      patch.status = status;
    }

    if (body.confessionText !== undefined) {
      const text = normalizeText(body.confessionText);
      const settings = await getStorageSettings();
      if (text.length < 10) {
        return NextResponse.json(
          { error: "Confession text must be at least 10 characters." },
          { status: 400 }
        );
      }
      if (text.length > settings.maxConfessionLength) {
        return NextResponse.json(
          {
            error: `Confession text exceeds configured limit (${settings.maxConfessionLength} chars).`,
          },
          { status: 400 }
        );
      }
      patch.confessionText = text;
    }

    if (body.adminNotes !== undefined) {
      patch.adminNotes = normalizeText(body.adminNotes).slice(0, 500);
    }

    const updated = await updateSubmissionByAdmin(id, patch);
    return NextResponse.json({ submission: updated });
  } catch (error) {
    console.error("PATCH /api/admin/submissions/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to update submission." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const body = (await req.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const reason =
      typeof body?.reason === "string" && body.reason.trim()
        ? body.reason.trim()
        : "Manual admin deletion";

    const deleted = await deleteSubmissionByAdmin(id, reason);
    if (!deleted) {
      return NextResponse.json(
        { error: "Submission not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/submissions/[id] error:", error);
    return NextResponse.json(
      { error: "Unable to delete submission." },
      { status: 500 }
    );
  }
}
