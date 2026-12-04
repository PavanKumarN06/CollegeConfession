import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/http";
import { getAdminSubmissionById, recordSocialShare } from "@/lib/repository";
import {
  getSocialPlatformsStatus,
  publishConfessionToSocialPlatform,
  type SocialPlatformId,
} from "@/lib/social";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const { id } = await context.params;
    const submission = await getAdminSubmissionById(id);
    if (!submission) {
      return NextResponse.json(
        { error: "Submission not found." },
        { status: 404 }
      );
    }

    if (submission.status !== "approved" && submission.status !== "published") {
      return NextResponse.json(
        {
          error:
            "Only approved or published confessions can be shared to social media.",
        },
        { status: 400 }
      );
    }

    const body = (await req.json().catch(() => null)) as Record<
      string,
      unknown
    > | null;
    const platform = String(body?.platform ?? "") as SocialPlatformId;
    const platforms = getSocialPlatformsStatus();
    const target = platforms.find((p) => p.id === platform);

    if (!target) {
      return NextResponse.json(
        { error: "Unsupported social platform." },
        { status: 400 }
      );
    }

    if (!target.configured) {
      return NextResponse.json(
        {
          error: `${target.name} is not configured in environment variables. Use the Copy button to post manually.`,
        },
        { status: 400 }
      );
    }

    // Strictly pass ONLY confessionText — never submitter name, email, or Google profile.
    await publishConfessionToSocialPlatform(
      platform,
      submission.confessionText
    );
    const updated = await recordSocialShare(id, platform);

    return NextResponse.json({
      ok: true,
      submission: updated,
      message: `Shared approved confession text to ${target.name}.`,
    });
  } catch (error) {
    console.error("POST /api/admin/submissions/[id]/share error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Social posting failed. You can still use the Copy button.",
      },
      { status: 502 }
    );
  }
}
