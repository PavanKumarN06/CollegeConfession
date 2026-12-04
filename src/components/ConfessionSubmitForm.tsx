"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  LogOut,
  Send,
  ShieldAlert,
} from "lucide-react";
import type { GoogleVisitorSession } from "@/lib/types";

interface Props {
  maxConfessionLength: number;
  retentionDays: number;
  isFull: boolean;
  totalSubmissions: number;
  maxSubmissions: number;
  googleConfigured: boolean;
  initialGoogleUser: GoogleVisitorSession | null;
  googleNotice?: string | null;
}

export function ConfessionSubmitForm({
  maxConfessionLength,
  retentionDays,
  isFull,
  totalSubmissions,
  maxSubmissions,
  googleConfigured,
  initialGoogleUser,
  googleNotice,
}: Props) {
  const [googleUser, setGoogleUser] = useState<GoogleVisitorSession | null>(
    initialGoogleUser
  );
  const [submitterName, setSubmitterName] = useState(
    initialGoogleUser?.name ?? ""
  );
  const [submitterContact, setSubmitterContact] = useState(
    initialGoogleUser?.email ?? ""
  );
  const [confessionText, setConfessionText] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    id: string;
    retentionDays: number;
    expiresAt: string;
  } | null>(null);

  async function handleGoogleSignOut() {
    setSigningOut(true);
    try {
      await fetch("/api/auth/google/session", { method: "DELETE" });
      setGoogleUser(null);
    } finally {
      setSigningOut(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isFull) return;

    setError(null);
    setSuccessInfo(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/confessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submitterName,
          submitterContact,
          confessionText,
          website,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        id?: string;
        retentionDays?: number;
        expiresAt?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Unable to submit your confession.");
        return;
      }

      setSuccessInfo({
        id: data.id ?? "",
        retentionDays: data.retentionDays ?? retentionDays,
        expiresAt: data.expiresAt ?? "",
      });
      setConfessionText("");
    } catch {
      setError("Network error while submitting. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const remainingChars = maxConfessionLength - confessionText.length;

  return (
    <section
      id="submit"
      aria-labelledby="submit-confession-heading"
      className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E6DFD3] pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Moderated Submission
          </span>
          <h2
            id="submit-confession-heading"
            className="font-editorial mt-2 text-2xl font-bold text-zinc-900"
          >
            Submit a Confession
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            No account required. Every submission is reviewed privately by an
            admin before anything goes public.
          </p>
        </div>

        <div className="rounded-xl bg-[#FAF7F2] px-3.5 py-2 text-xs text-zinc-700 border border-[#E6DFD3]">
          <div className="flex items-center gap-1.5 font-semibold text-zinc-900">
            <Clock className="h-3.5 w-3.5 text-indigo-800" aria-hidden="true" />
            Kept for {retentionDays} days
          </div>
          <p className="mt-0.5 text-zinc-600">
            Storage: {totalSubmissions}/{maxSubmissions} slots used
          </p>
        </div>
      </div>

      {/* Optional Google Sign-In Box */}
      <div className="mt-5 rounded-xl border border-stone-200 bg-[#FAF7F2] p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <p className="text-sm font-semibold text-zinc-900">
              Optional: Sign in with Google
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-zinc-600">
              Signing in is <strong>not required</strong>. If you choose to sign
              in, we only read your basic Google profile <strong>name</strong>{" "}
              and <strong>email address</strong> to prefill the form below. Your
              Google profile is never displayed publicly or sent to social media.
            </p>
          </div>

          <div className="shrink-0">
            {googleUser ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-900 border border-emerald-200">
                  Signed in: {googleUser.email}
                </span>
                <button
                  type="button"
                  onClick={handleGoogleSignOut}
                  disabled={signingOut}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-stone-100 disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            ) : googleConfigured ? (
              <a
                href="/api/auth/google"
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-900 shadow-xs transition-colors hover:bg-stone-50"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Sign in with Google
              </a>
            ) : (
              <span className="inline-flex items-center rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs text-zinc-600">
                Google Sign-In not configured (submit freely below)
              </span>
            )}
          </div>
        </div>

        {googleNotice && (
          <p className="mt-2.5 text-xs font-medium text-indigo-800">
            {googleNotice}
          </p>
        )}
      </div>

      {/* Storage Full Pause Notice */}
      {isFull && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-950"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0 text-rose-700"
            aria-hidden="true"
          />
          <div>
            <h3 className="text-sm font-bold">
              Confession submissions are temporarily paused
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-rose-900">
              Our free-tier storage limit ({totalSubmissions}/{maxSubmissions}{" "}
              saved submissions) is currently full. New submissions will reopen
              as soon as admins review and clear older entries or expired
              records are purged.
            </p>
          </div>
        </div>
      )}

      {/* Submission Form */}
      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="submitterName"
              className="block text-sm font-semibold text-zinc-900"
            >
              Your Name <span className="text-rose-700">*</span>
            </label>
            <input
              id="submitterName"
              name="submitterName"
              type="text"
              required
              disabled={isFull || submitting}
              value={submitterName}
              onChange={(e) => setSubmitterName(e.target.value)}
              placeholder="e.g., Alex Rivera"
              maxLength={100}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 disabled:bg-stone-100"
            />
            <p className="mt-1 text-xs text-zinc-500">
              Visible only to admins. Never published.
            </p>
          </div>

          <div>
            <label
              htmlFor="submitterContact"
              className="block text-sm font-semibold text-zinc-900"
            >
              College Email or Contact Detail{" "}
              <span className="text-rose-700">*</span>
            </label>
            <input
              id="submitterContact"
              name="submitterContact"
              type="text"
              required
              disabled={isFull || submitting}
              value={submitterContact}
              onChange={(e) => setSubmitterContact(e.target.value)}
              placeholder="e.g., alex.rivera@college.edu"
              maxLength={160}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 disabled:bg-stone-100"
            />
            <p className="mt-1 text-xs text-zinc-500">
              Used for campus accountability only. Never published.
            </p>
          </div>
        </div>

        {/* Honeypot field hidden from human visitors */}
        <div className="hidden" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="confessionText"
              className="block text-sm font-semibold text-zinc-900"
            >
              Confession Text <span className="text-rose-700">*</span>
            </label>
            <span
              className={`font-mono text-xs ${
                remainingChars < 80 ? "font-semibold text-orange-700" : "text-zinc-500"
              }`}
            >
              {confessionText.length}/{maxConfessionLength} chars
            </span>
          </div>
          <textarea
            id="confessionText"
            name="confessionText"
            required
            disabled={isFull || submitting}
            value={confessionText}
            onChange={(e) => setConfessionText(e.target.value)}
            rows={5}
            maxLength={maxConfessionLength}
            placeholder="Share a campus story, appreciation, or honest thought..."
            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-3 text-sm leading-relaxed text-zinc-900 placeholder:text-zinc-400 disabled:bg-stone-100"
          />
        </div>

        {/* Required Exact Anonymity Disclosure */}
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <Info
              className="mt-0.5 h-5 w-5 shrink-0 text-amber-800"
              aria-hidden="true"
            />
            <p className="font-semibold leading-relaxed">
              Your confession is anonymous to the public, but the admin can see
              who submitted it. If approved, only the confession text may be
              shared publicly or on social media.
            </p>
          </div>
        </div>

        {/* Safety, Privacy, and Retention Reminder */}
        <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs leading-relaxed text-zinc-700">
          <div className="flex items-start gap-2">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-zinc-700"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p>
                <strong>Safety &amp; Boundaries:</strong> This site is{" "}
                <strong>not an emergency service</strong>. Do not submit
                emergencies, self-harm threats, sensitive personal info, or
                identifying details about other people.
              </p>
              <p>
                <strong>Retention Notice:</strong> Submissions are retained for{" "}
                <strong>{retentionDays} days</strong> before becoming eligible
                for scheduled retention cleanup, and deletions are recorded in an
                admin audit log (records are never deleted silently).{" "}
                <Link
                  href="/about#privacy"
                  className="font-semibold text-indigo-800 underline hover:text-indigo-950"
                >
                  Read full Privacy Notice
                </Link>
                .
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900"
          >
            {error}
          </div>
        )}

        {successInfo && (
          <div
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950"
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Confession submitted for private admin review!
                </p>
                <p className="mt-1 text-xs text-emerald-900">
                  Reference ID:{" "}
                  <span className="font-mono">{successInfo.id.slice(0, 8)}</span>{" "}
                  &bull; Retained for {successInfo.retentionDays} days (until{" "}
                  {new Date(successInfo.expiresAt).toLocaleDateString()}).
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={isFull || submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-800 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-900 disabled:cursor-not-allowed disabled:bg-stone-400"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {submitting
              ? "Submitting..."
              : isFull
                ? "Submissions Paused (Storage Full)"
                : "Submit Confession"}
          </button>
        </div>
      </form>
    </section>
  );
}
