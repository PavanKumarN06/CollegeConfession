import type { Metadata } from "next";
import { ConfessionSubmitForm } from "@/components/ConfessionSubmitForm";
import { ConfessionsFeed } from "@/components/ConfessionsFeed";
import {
  getGoogleOAuthConfig,
  getGoogleVisitorSession,
} from "@/lib/google-oauth";
import { getStorageStats, listPublicConfessions } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confessions",
  description:
    "Submit an anonymous-to-public college confession and read approved campus confessions.",
};

function resolveGoogleNotice(params: {
  google_signed_in?: string;
  google_error?: string;
}): string | null {
  if (params.google_signed_in === "1") {
    return "Signed in with Google! Your name and email have been prefilled. You can use the email or enter a phone number instead.";
  }
  switch (params.google_error) {
    case "not_configured":
      return "Google Sign-In is not configured on this server yet. You can submit directly using the form below.";
    case "cancelled":
      return "Google Sign-In was cancelled. No worries—you can still submit without signing in.";
    case "invalid_state":
    case "token_exchange_failed":
    case "missing_token":
    case "userinfo_failed":
    case "incomplete_profile":
    case "callback_failed":
    case "oauth_start_failed":
      return "Could not complete Google Sign-In. You can still submit your confession directly below.";
    default:
      return null;
  }
}

export default async function ConfessionsPage({
  searchParams,
}: {
  searchParams: Promise<{ google_signed_in?: string; google_error?: string }>;
}) {
  const [resolvedParams, stats, { confessions, total }, googleUser] =
    await Promise.all([
      searchParams,
      getStorageStats(),
      listPublicConfessions(60, 0),
      getGoogleVisitorSession(),
    ]);

  const googleCfg = getGoogleOAuthConfig();
  const googleNotice = resolveGoogleNotice(resolvedParams);

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6 sm:py-12">
      <header className="max-w-3xl">
        <h1 className="font-editorial text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          Campus Confessions
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-zinc-600">
          Share what&apos;s on your mind or browse confessions approved by
          campus moderators.
        </p>
      </header>

      <ConfessionSubmitForm
        maxConfessionLength={stats.maxConfessionLength}
        retentionDays={stats.retentionDays}
        isFull={stats.isFull}
        totalSubmissions={stats.totalSubmissions}
        maxSubmissions={stats.maxSubmissions}
        googleConfigured={googleCfg.configured}
        initialGoogleUser={googleUser}
        googleNotice={googleNotice}
      />

      <ConfessionsFeed confessions={confessions} total={total} />
    </div>
  );
}
