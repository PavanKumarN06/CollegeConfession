import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  MessageSquarePlus,
  Sparkles,
} from "lucide-react";
import { EventCard } from "@/components/EventCard";
import { listPublicConfessions, listPublicEvents } from "@/lib/repository";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [{ confessions }, upcomingEvents] = await Promise.all([
    listPublicConfessions(4, 0),
    listPublicEvents({ upcomingOnly: true, limit: 3 }),
  ]);

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6 sm:py-14">
      {/* Hero Section */}
      <section className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 px-6 py-9 text-white shadow-xl shadow-indigo-950/15 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-orange-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-violet-400/20 blur-3xl"
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-orange-100 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              YOUR CAMPUS. YOUR STORIES.
            </span>

            <h1 className="font-editorial mt-5 max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              College Confessions
              <span className="mt-2 block text-orange-300">Say what’s on your mind.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-indigo-100 sm:text-lg">
              Crushes, shout-outs, funny moments, campus memories—this is your
              space to share the little things that make college life yours.
              Find your voice, then find your next campus event.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/confessions#submit"
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-orange-400 px-6 py-3.5 text-sm font-bold text-indigo-950 shadow-lg shadow-orange-950/20 transition hover:-translate-y-0.5 hover:bg-orange-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-200"
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                Share your confession
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/events"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                <Calendar className="h-4 w-4 text-orange-200" aria-hidden="true" />
                Explore campus events
              </Link>
            </div>
            <p className="mt-4 text-xs text-indigo-200">
              No sign-in needed to share your story.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-sm rotate-1 rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-indigo-950/20 backdrop-blur-md sm:p-6">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-orange-300/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-orange-200">
                Campus voices
              </span>
              <Sparkles className="h-5 w-5 text-orange-300" aria-hidden="true" />
            </div>
            <p className="font-editorial mt-8 text-2xl font-semibold leading-snug text-white sm:text-3xl">
              “Some of the best college memories start with a small moment.”
            </p>
            <div className="mt-8 flex items-center gap-3 border-t border-white/15 pt-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-300 text-indigo-950">
                <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Got a story?</p>
                <p className="text-xs text-indigo-200">It belongs here.</p>
              </div>
            </div>
            <div aria-hidden="true" className="absolute -bottom-3 -right-3 h-12 w-12 rounded-2xl bg-orange-400/80 blur-2xl" />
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
          <div className="rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-orange-50 px-6 py-9 text-center sm:px-10">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-800 shadow-sm">
              <Calendar className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-base font-bold text-zinc-900">
              Something fun could be next.
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-zinc-600">
              No upcoming events are listed yet. Check back soon for what’s
              happening around campus.
            </p>
            <Link
              href="/events"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-800 hover:text-indigo-950"
            >
              Browse events <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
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
          <div className="relative isolate overflow-hidden rounded-3xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 px-6 py-10 text-center shadow-sm sm:px-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-orange-200/50 blur-3xl" />
            <div className="relative mx-auto max-w-xl">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-orange-700 shadow-sm ring-1 ring-orange-100">
                <MessageSquarePlus className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="font-editorial mt-4 text-2xl font-bold text-zinc-900 sm:text-3xl">
                Start the conversation.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600 sm:text-base">
                The campus feed is waiting for its first story. Share a funny
                moment, a kind shout-out, or something you’ve been meaning to say.
              </p>
              <Link
                href="/confessions#submit"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-700 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-orange-800"
              >
                Be the first to share
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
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

    </div>
  );
}
