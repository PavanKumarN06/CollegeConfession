import type { Metadata } from "next";
import Link from "next/link";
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

      <section
        aria-labelledby="submission-notices-heading"
        className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-6 shadow-sm sm:p-8"
      >
        <h2
          id="submission-notices-heading"
          className="font-editorial text-2xl font-bold text-zinc-900"
        >
          Privacy, Safety &amp; Retention
        </h2>
        <div className="mt-5 grid gap-5 text-sm leading-relaxed text-zinc-700 md:grid-cols-3">
          <div>
            <h3 className="font-bold text-zinc-900">Submitter privacy</h3>
            <p className="mt-1.5">
              Moderators can view the details you provide. If approved,
              confession text may be shared publicly or on social media; your
              name and contact details are not included.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-zinc-900">Safety &amp; Boundaries</h3>
            <p className="mt-1.5">
              This site is <strong>not an emergency service</strong>. Do not
              submit emergencies, self-harm threats, sensitive personal info,
              or identifying details about other people.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-zinc-900">Retention Notice</h3>
            <p className="mt-1.5">
              Submissions are retained for <strong>{stats.retentionDays} days</strong>{" "}
              before becoming eligible for scheduled retention cleanup, and
              deletions are recorded in an admin audit log (records are never
              deleted silently).{" "}
              <Link
                href="/about#privacy"
                className="font-semibold text-indigo-800 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-950"
              >
                Read full Privacy Notice
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
