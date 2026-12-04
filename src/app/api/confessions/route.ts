import { NextRequest, NextResponse } from "next/server";
import { getGoogleVisitorSession } from "@/lib/google-oauth";
import { getClientIpKey } from "@/lib/http";
import {
  createSubmission,
  getStorageStats,
  listPublicConfessions,
} from "@/lib/repository";
import { validateSubmissionInput } from "@/lib/validation";

const submissionRateMap = new Map<string, { count: number; resetAt: number }>();
const MAX_SUBMISSIONS_PER_WINDOW = 10;
const SUBMISSION_WINDOW_MS = 10 * 60 * 1000;

function checkSubmissionRate(ipKey: string): boolean {
  const now = Date.now();
  const entry = submissionRateMap.get(ipKey);
  if (!entry || now >= entry.resetAt) {
    submissionRateMap.set(ipKey, {
      count: 1,
      resetAt: now + SUBMISSION_WINDOW_MS,
    });
    return true;
  }
  if (entry.count >= MAX_SUBMISSIONS_PER_WINDOW) {
    return false;
  }
  entry.count += 1;
  return true;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = Number.parseInt(searchParams.get("limit") ?? "50", 10) || 50;
    const offset = Number.parseInt(searchParams.get("offset") ?? "0", 10) || 0;

    const [{ confessions, total }, stats] = await Promise.all([
      listPublicConfessions(limit, offset),
      getStorageStats(),
    ]);

    return NextResponse.json({
      confessions,
      total,
      limits: {
        maxConfessionLength: stats.maxConfessionLength,
        retentionDays: stats.retentionDays,
        maxSubmissions: stats.maxSubmissions,
        totalSubmissions: stats.totalSubmissions,
        isFull: stats.isFull,
      },
    });
  } catch (error) {
    console.error("GET /api/confessions error:", error);
    return NextResponse.json(
      { error: "Unable to load confessions right now." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const ipKey = getClientIpKey(req);
    if (!checkSubmissionRate(ipKey)) {
      return NextResponse.json(
        {
          error:
            "Too many submissions from your connection. Please wait a few minutes and try again.",
        },
        { status: 429 }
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

    // Simple bot honeypot field (kept hidden from real visitors)
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json(
        { error: "Submission rejected." },
        { status: 400 }
      );
    }

    const stats = await getStorageStats();
    if (stats.isFull) {
      return NextResponse.json(
        {
          error: `Submissions are temporarily paused because storage is full (${stats.totalSubmissions}/${stats.maxSubmissions} saved records). Please check back after admins review or clear older entries.`,
          code: "STORAGE_FULL",
        },
        { status: 409 }
      );
    }

    const validated = validateSubmissionInput(body, stats.maxConfessionLength);
    if (!validated.ok) {
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const visitor = await getGoogleVisitorSession();
    const authProvider =
      visitor &&
      validated.data.submitterContact.toLowerCase() ===
        visitor.email.toLowerCase()
        ? "google"
        : "form";

    const result = await createSubmission(validated.data, authProvider);
    if (!result.ok) {
      return NextResponse.json(
        {
          error: `Submissions are temporarily paused because storage is full (limit: ${result.maxSubmissions} records).`,
          code: "STORAGE_FULL",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        id: result.id,
        retentionDays: result.retentionDays,
        expiresAt: result.expiresAt,
        message:
          "Your confession has been received for private admin review. If approved, only your confession text may be shared publicly.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/confessions error:", error);
    return NextResponse.json(
      { error: "Unable to save confession right now." },
      { status: 500 }
    );
  }
}
