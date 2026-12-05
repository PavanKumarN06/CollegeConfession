import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertOctagon,
  Clock,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { getStorageStats } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About & Privacy Notice",
  description:
    "Learn how College Confessions works, how submissions are moderated, our privacy notice, and emergency safety boundaries.",
};

export default async function AboutPage() {
  const stats = await getStorageStats();

  return (
    <div className="mx-auto max-w-4xl space-y-10 px-4 py-10 sm:px-6 sm:py-12">
      <header>
        <h1 className="font-editorial text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          About College Confessions
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-600">
          Built as a free, open-source campus community platform where students
          can express themselves thoughtfully and stay informed about upcoming
          college events.
        </p>
      </header>

      {/* Emergency Service Disclaimer */}
      <section
        aria-labelledby="emergency-heading"
        className="rounded-2xl border-2 border-rose-300 bg-rose-50 p-6 text-rose-950"
      >
        <div className="flex items-start gap-3.5">
          <AlertOctagon
            className="mt-0.5 h-6 w-6 shrink-0 text-rose-700"
            aria-hidden="true"
          />
          <div>
            <h2 id="emergency-heading" className="text-lg font-bold">
              Important: This site is NOT an emergency service
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-rose-900">
              Confessions are reviewed manually by volunteer/student admins on
              an intermittent schedule and are <strong>not</strong> monitored in
              real time. Do not submit emergencies, medical crises, threats,
              self-harm situations, or urgent safety reports here.
            </p>
            <p className="mt-2 text-sm font-medium text-rose-950">
              If you or someone else is in immediate danger, contact campus
              security, local emergency responders (e.g., 911 / 112), or your
              college&apos;s 24/7 counseling or crisis helpline immediately.
            </p>
          </div>
        </div>
      </section>

      {/* Purpose */}
      <section
        aria-labelledby="purpose-heading"
        className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs sm:p-8"
      >
        <h2
          id="purpose-heading"
          className="font-editorial text-2xl font-bold text-zinc-900"
        >
          Our Purpose
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-zinc-700 sm:text-base">
          Campus life is full of shared moments, quiet appreciation, funny
          stories, and stress that helps to talk through. College Confessions
          pairs a moderated confession board with a central college events
          directory so students can connect while keeping the community safe,
          respectful, and free of harassment.
        </p>
      </section>

      <section
        aria-label="Developer credit"
        className="relative isolate overflow-hidden rounded-2xl border border-rose-200 bg-gradient-to-r from-white via-rose-50 to-violet-50 px-5 py-5 text-center shadow-sm shadow-rose-100 sm:py-6"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-6 -top-10 h-28 w-28 rounded-full bg-pink-200/60 blur-2xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-100 bg-white/85 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-rose-700">
            <Sparkles className="h-3 w-3 text-amber-500" aria-hidden="true" />
            Made with care
          </span>
          <p className="font-editorial mt-2 text-lg font-bold text-zinc-900 sm:text-xl">
            Developed by{" "}
            <span className="bg-gradient-to-r from-rose-600 to-violet-700 bg-clip-text text-transparent">
              Power Pavan
            </span>
          </p>
        </div>
      </section>

      {/* Privacy and moderation highlights */}
      <section
        aria-labelledby="trust-heading"
        className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs sm:p-8"
      >
        <h2
          id="trust-heading"
          className="font-editorial text-2xl font-bold text-zinc-900"
        >
          What to Expect
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <article className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
              <EyeOff className="h-4 w-4 shrink-0 text-indigo-800" aria-hidden="true" />
              Anonymous to the Public
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Your name and contact details are kept private for admin review
              only and never appear in the public feed or social posts.
            </p>
          </article>

          <article className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
              <ShieldCheck className="h-4 w-4 shrink-0 text-indigo-800" aria-hidden="true" />
              Reviewed Before Publishing
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Every confession goes through human admin moderation to remove
              identifying names, spam, or harmful content.
            </p>
          </article>

          <article className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-4">
            <h3 className="flex items-center gap-2 text-sm font-bold text-zinc-900">
              <Clock className="h-4 w-4 shrink-0 text-indigo-800" aria-hidden="true" />
              Transparent Retention ({stats.retentionDays} Days)
            </h3>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-zinc-700">
              Kept for {stats.retentionDays} days
            </p>
            <p className="mt-1 text-sm leading-relaxed text-zinc-600">
              Storage: {stats.totalSubmissions}/{stats.maxSubmissions} slots used
            </p>
          </article>
        </div>
      </section>

      {/* How Confession Review Works */}
      <section
        aria-labelledby="review-heading"
        className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs sm:p-8"
      >
        <h2
          id="review-heading"
          className="font-editorial text-2xl font-bold text-zinc-900"
        >
          How Confession Review Works
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2">
          <li className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-4">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-800 text-xs font-bold text-white">
              1
            </span>
            <h3 className="mt-2.5 text-sm font-bold text-zinc-900">
              Submit With Private Accountability
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              You enter your name, email or phone number, and confession text.
              Signing in with Google is optional and prefills your name and
              email.
            </p>
          </li>

          <li className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-4">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-800 text-xs font-bold text-white">
              2
            </span>
            <h3 className="mt-2.5 text-sm font-bold text-zinc-900">
              Private Admin Moderation
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              Authorized admins view submissions in a password-protected
              dashboard. Submissions wait in a pending queue until reviewed.
            </p>
          </li>

          <li className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-4">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-800 text-xs font-bold text-white">
              3
            </span>
            <h3 className="mt-2.5 text-sm font-bold text-zinc-900">
              Edit / Redact &amp; Approve
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              Admins may reject abusive posts or lightly edit confession text to
              remove accidental names or private info before publishing.
            </p>
          </li>

          <li className="rounded-xl border border-[#E6DFD3] bg-[#FAF7F2] p-4">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-800 text-xs font-bold text-white">
              4
            </span>
            <h3 className="mt-2.5 text-sm font-bold text-zinc-900">
              Anonymous Public &amp; Social Publishing
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">
              Only the approved confession text appears on the public feed or is
              shared to social media—never your name, email, or Google profile.
            </p>
          </li>
        </ol>
      </section>

      {/* Privacy Notice */}
      <section
        id="privacy"
        aria-labelledby="privacy-heading"
        className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-indigo-800" aria-hidden="true" />
          <h2
            id="privacy-heading"
            className="font-editorial text-2xl font-bold text-zinc-900"
          >
            Privacy Notice &amp; Data Retention
          </h2>
        </div>

        <div className="mt-5 space-y-5 text-sm leading-relaxed text-zinc-700">
          <div className="flex items-start gap-3">
            <Eye
              className="mt-0.5 h-4 w-4 shrink-0 text-indigo-800"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-bold text-zinc-900">What data is collected</h3>
              <p className="mt-1">
                When you submit a confession, we collect your{" "}
                <strong>name</strong>,{" "}
                <strong>email address or phone number</strong>, and{" "}
                <strong>confession text</strong>. If you use the optional
                &ldquo;Sign in with Google&rdquo; button, your name and email
                are prefilled; you can replace the email with a phone number.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Clock
              className="mt-0.5 h-4 w-4 shrink-0 text-indigo-800"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-bold text-zinc-900">
                When data is deleted (Retention Policy)
              </h3>
              <p className="mt-1">
                Submissions are currently kept for{" "}
                <strong>{stats.retentionDays} days</strong> (current storage
                capacity: {stats.totalSubmissions}/{stats.maxSubmissions}{" "}
                submissions). Admins can delete individual submissions or run
                retention purges on expired records. Every deletion and purge is
                recorded in an internal deletion audit log so records are{" "}
                <strong>never deleted silently</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-0.5 h-4 w-4 shrink-0 text-orange-700"
              aria-hidden="true"
            />
            <div>
              <h3 className="font-bold text-zinc-900">
                What not to submit
              </h3>
              <p className="mt-1">
                Please do not submit emergencies, medical or financial details,
                passwords, doxxing, or identifying details about other students
                or staff.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-[#E6DFD3] pt-5">
          <Link
            href="/confessions#submit"
            className="rounded-xl bg-indigo-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900"
          >
            Submit a Confession
          </Link>
          <Link
            href="/events"
            className="rounded-xl border border-stone-300 bg-[#FAF7F2] px-5 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-stone-200/70"
          >
            Browse College Events
          </Link>
        </div>
      </section>
    </div>
  );
}
