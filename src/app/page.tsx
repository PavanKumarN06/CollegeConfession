import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  EyeOff,
  MessageSquarePlus,
  ShieldCheck,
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

        {/* Key Trust Pillars */}
        <div className="mt-10 grid gap-4 border-t border-[#E6DFD3] pt-8 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#FAF7F2] p-4 border border-[#E6DFD3]">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900">
              <EyeOff className="h-4 w-4 text-indigo-800" aria-hidden="true" />
              Anonymous to the Public
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
              Your name and contact details are kept private for admin review
              only and never appear in the public feed or social posts.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] p-4 border border-[#E6DFD3]">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900">
              <ShieldCheck
                className="h-4 w-4 text-indigo-800"
                aria-hidden="true"
              />
              Reviewed Before Publishing
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
              Every confession goes through human admin moderation to remove
              identifying names, spam, or harmful content.
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] p-4 border border-[#E6DFD3]">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900">
              <Calendar className="h-4 w-4 text-indigo-800" aria-hidden="true" />
              Transparent Retention ({stats.retentionDays} Days)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
              No sign-in required. Submissions stay stored for{" "}
              {stats.retentionDays} days, and deletions are logged clearly.
            </p>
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
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="recent-confessions-heading"
              className="font-editorial text-2xl font-bold text-zinc-900 sm:text-3xl"
            >
              Recent Campus Confessions
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              Approved confessions shared publicly without submitter details.
            </p>
          </div>
          <Link
            href="/confessions"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-800 hover:text-indigo-950"
          >
            Read all &amp; submit yours
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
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
                className="flex flex-col justify-between rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs"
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
    </div>
  );
}
