import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/http";
import {
  bulkDeleteSubmissionsByStatus,
  getStorageSettings,
  getStorageStats,
  listDeletionLogs,
  purgeExpiredSubmissions,
  updateStorageSettings,
} from "@/lib/repository";
import type { SubmissionStatus } from "@/lib/types";
import { validateStorageSettingsInput } from "@/lib/validation";

const VALID_BULK_STATUSES: ReadonlySet<SubmissionStatus> = new Set([
  "pending",
  "approved",
  "published",
  "rejected",
]);

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const [stats, settings, deletionLogs] = await Promise.all([
      getStorageStats(),
      getStorageSettings(),
      listDeletionLogs(40),
    ]);

    return NextResponse.json({ stats, settings, deletionLogs });
  } catch (error) {
    console.error("GET /api/admin/storage error:", error);
    return NextResponse.json(
      { error: "Unable to load storage metrics." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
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

    const validated = validateStorageSettingsInput(body);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const settings = await updateStorageSettings(validated.data);
    const stats = await getStorageStats();
    return NextResponse.json({ settings, stats });
  } catch (error) {
    console.error("PATCH /api/admin/storage error:", error);
    return NextResponse.json(
      { error: "Unable to update storage settings." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    const action = String(body?.action ?? "");

    let deletedCount = 0;
    if (action === "purge_expired") {
      deletedCount = await purgeExpiredSubmissions();
    } else if (action === "bulk_delete_status") {
      const status = String(body?.status ?? "") as SubmissionStatus;
      if (!VALID_BULK_STATUSES.has(status)) {
        return NextResponse.json(
          { error: "Invalid status for bulk deletion." },
          { status: 400 }
        );
      }
      const reason =
        typeof body?.reason === "string" && body.reason.trim()
          ? body.reason.trim()
          : undefined;
      deletedCount = await bulkDeleteSubmissionsByStatus(status, reason);
    } else {
      return NextResponse.json(
        { error: "Unsupported storage action." },
        { status: 400 }
      );
    }

    const [stats, deletionLogs] = await Promise.all([
      getStorageStats(),
      listDeletionLogs(40),
    ]);

    return NextResponse.json({
      ok: true,
      deletedCount,
      stats,
      deletionLogs,
    });
  } catch (error) {
    console.error("POST /api/admin/storage error:", error);
    return NextResponse.json(
      { error: "Unable to run storage cleanup action." },
      { status: 500 }
    );
  }
}
