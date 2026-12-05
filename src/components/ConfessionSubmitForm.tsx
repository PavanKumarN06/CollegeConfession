"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Lock,
  Send,
} from "lucide-react";

interface Props {
  maxConfessionLength: number;
  retentionDays: number;
  isFull: boolean;
  totalSubmissions: number;
  maxSubmissions: number;
}

export function ConfessionSubmitForm({
  maxConfessionLength,
  retentionDays,
  isFull,
  totalSubmissions,
  maxSubmissions,
}: Props) {
  const [submitterName, setSubmitterName] = useState("");
  const [submitterContact, setSubmitterContact] = useState("");
  const [confessionText, setConfessionText] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    id: string;
    retentionDays: number;
    expiresAt: string;
  } | null>(null);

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
      className="relative isolate overflow-hidden rounded-3xl border border-rose-100 bg-white p-6 shadow-xl shadow-rose-100/60 sm:p-8"
    >
      <div className="relative -mx-6 -mt-6 mb-6 overflow-hidden rounded-t-3xl border-b border-rose-100 bg-gradient-to-br from-white via-rose-50 to-pink-100 px-6 py-6 sm:-mx-8 sm:-mt-8 sm:px-8 sm:py-7">
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-fuchsia-200/50 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white/85 px-3 py-1 text-xs font-bold text-rose-800 shadow-sm">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Moderated Submission
          </span>
          <h2
            id="submit-confession-heading"
            className="font-editorial mt-2 text-2xl font-bold text-zinc-900"
          >
            Submit a Confession
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-zinc-600">
            No account required. Every submission is reviewed privately by an
            admin before anything goes public.
          </p>
        </div>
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
              className="mt-1.5 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 shadow-xs transition placeholder:text-zinc-400 hover:border-rose-300 focus:border-rose-400 focus:outline-none focus:ring-4 focus:ring-rose-100 disabled:bg-stone-100"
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
              Email or Phone Number{" "}
              <span className="text-rose-700">*</span>
            </label>
            <input
              id="submitterContact"
              name="submitterContact"
              type="text"
              required
              autoComplete="email"
              disabled={isFull || submitting}
              value={submitterContact}
              onChange={(e) => setSubmitterContact(e.target.value)}
              placeholder="e.g., alex@example.com or +1 555 123 4567"
              maxLength={160}
              className="mt-1.5 w-full rounded-xl border border-rose-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 shadow-xs transition placeholder:text-zinc-400 hover:border-rose-300 focus:border-rose-400 focus:outline-none focus:ring-4 focus:ring-rose-100 disabled:bg-stone-100"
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
                remainingChars < 80 ? "font-semibold text-rose-700" : "text-zinc-500"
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
            className="mt-1.5 w-full rounded-2xl border border-rose-200 bg-gradient-to-b from-white to-rose-50/40 px-4 py-3.5 text-sm leading-relaxed text-zinc-900 shadow-xs transition placeholder:text-zinc-400 hover:border-rose-300 focus:border-rose-400 focus:outline-none focus:ring-4 focus:ring-rose-100 disabled:bg-stone-100"
          />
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
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-rose-200 transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-pink-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200 disabled:cursor-not-allowed disabled:bg-stone-400 disabled:shadow-none"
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
