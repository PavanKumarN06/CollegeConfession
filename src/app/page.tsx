import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  MessageSquarePlus,
  Sparkles,
} from "lucide-react";
import { EventCard } from "@/components/EventCard";
import {
  getStorageStats,
  listPublicConfessions,
  listPublicEvents,
} from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ confessions }, upcomingEvents, stats] = await Promise.all([
    listPublicConfessions(4, 0),
    listPublicEvents({ upcomingOnly: true, limit: 3 }),
    getStorageStats(),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-[#E6DFD3] bg-white p-7 shadow-sm sm:p-12">
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3.5 py-1 text-xs font-semibold text-orange-900 border border-orange-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Campus Community Board
          </span>

          <h1 className="font-editorial mt-4 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
            College Confessions
          </h1>

          <p className="mt-4 text-base leading-relaxed text-zinc-700 sm:text-lg">
            A welcoming campus corner to share honest thoughts, shout-outs, and
            everyday college moments anonymously with the public—while keeping
            track of upcoming fests, workshops, and club events across campus.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/confessions#submit"
              className="inline-flex items-center gap-2 rounded-xl bg-orange-700 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-orange-800"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              Submit a Confession
            </Link>
            <Link
              href="/events"
              className="inline-flex items-center gap-2 rounded-xl border border-stone-300 bg-[#FAF7F2] px-5 py-3.5 text-sm font-semibold text-zinc-900 transition-colors hover:bg-stone-200/70"
            >
              <Calendar className="h-4 w-4 text-indigo-800" aria-hidden="true" />
              Explore College Events
            </Link>
          </div>
        </div>

      </section>

      {/* Featured Upcoming Events */}
      <section aria-labelledby="featured-events-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="featured-events-heading"
              className="font-editorial text-2xl font-bold text-zinc-900 sm:text-3xl"
            >
              Featured Upcoming Events
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Don&apos;t miss upcoming club nights, tech talks, and campus
              gatherings.
            </p>
          </div>
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-800 hover:text-indigo-950"
          >
            View all events
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CFC0] bg-white p-8 text-center">
            <p className="text-sm font-medium text-zinc-800">
              No upcoming events published right now.
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Admins can publish campus events anytime from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} isUpcoming={true} />
            ))}
          </div>
        )}
      </section>

      {/* Recent Approved Confessions Preview */}
      <section
        aria-labelledby="recent-confessions-heading"
        className="space-y-5"
      >
        <div className="relative isolate overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-indigo-50 p-5 shadow-sm sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full bg-orange-200/40 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-3 py-1 text-xs font-bold uppercase tracking-wide text-orange-900 shadow-sm">
                <MessageSquarePlus
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                />
                Campus voices
              </span>
              <h2
                id="recent-confessions-heading"
                className="font-editorial mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl"
              >
                Recent Campus Confessions
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-700 sm:text-base">
                Approved confessions shared publicly without submitter details.
              </p>
            </div>
            <Link
              href="/confessions"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-800 px-5 py-3 text-sm font-semibold text-white shadow-md transition duration-200 hover:-translate-y-0.5 hover:bg-indigo-900 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-300 sm:w-auto"
            >
              Read all &amp; submit yours
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>

        {confessions.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CFC0] bg-white p-8 text-center">
            <p className="text-sm font-medium text-zinc-800">
              No confessions have been published yet.
            </p>
            <Link
              href="/confessions#submit"
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-800 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900"
            >
              Be the first to submit
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {confessions.map((c) => (
              <article
                key={c.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E6DFD3] border-l-4 border-l-orange-400 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-900 sm:text-base">
                  &ldquo;{c.confessionText}&rdquo;
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-zinc-500">
                  <span className="font-mono text-indigo-800">
                    #{c.id.slice(0, 6)}
                  </span>
                  <time dateTime={c.publishedAt}>
                    {new Date(c.publishedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </time>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Privacy, safety, and retention information */}
      <section
        aria-labelledby="home-notices-heading"
        className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-amber-50 p-6 shadow-sm sm:p-8"
      >
        <h2
          id="home-notices-heading"
          className="font-editorial text-2xl font-bold text-zinc-900 sm:text-3xl"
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
