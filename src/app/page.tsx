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
      <section className="relative isolate overflow-hidden rounded-[2rem] border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-pink-100 px-6 py-9 text-zinc-900 shadow-xl shadow-rose-200/40 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-fuchsia-300/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 left-1/3 h-72 w-72 rounded-full bg-amber-200/45 blur-3xl"
        />
        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/85 px-4 py-1.5 text-xs font-bold tracking-wide text-rose-700 shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              YOUR CAMPUS. YOUR STORIES.
            </span>

            <h1 className="font-editorial mt-5 max-w-2xl text-4xl font-bold leading-[1.08] tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
              College Confessions
              <span className="mt-2 block bg-gradient-to-r from-rose-600 via-pink-600 to-violet-600 bg-clip-text text-transparent">Say what’s on your mind.</span>
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
              Crushes, shout-outs, funny moments, campus memories—this is your
              space to share the little things that make college life yours.
              Find your voice, then find your next campus event.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/confessions#submit"
                className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-rose-300/50 transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-pink-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200"
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                Share your confession
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/events"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-violet-200 bg-white px-5 py-3.5 text-sm font-semibold text-violet-900 shadow-sm transition hover:-translate-y-0.5 hover:bg-violet-50"
              >
                <Calendar className="h-4 w-4 text-violet-600" aria-hidden="true" />
                Explore campus events
              </Link>
            </div>
            <p className="mt-4 text-xs font-medium text-rose-700">
              No sign-in needed to share your story.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-sm rotate-1 rounded-3xl border border-rose-100 bg-white/90 p-5 shadow-2xl shadow-rose-200/50 backdrop-blur-md sm:p-6">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-rose-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                Campus voices
              </span>
              <Sparkles className="h-5 w-5 text-amber-500" aria-hidden="true" />
            </div>
            <p className="font-editorial mt-8 text-2xl font-semibold leading-snug text-zinc-900 sm:text-3xl">
              “Some of the best college memories start with a small moment.”
            </p>
            <div className="mt-8 flex items-center gap-3 border-t border-rose-100 pt-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-rose-100 to-violet-100 text-rose-700">
                <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-zinc-900">Got a story?</p>
                <p className="text-xs text-zinc-500">It belongs here.</p>
              </div>
            </div>
            <div aria-hidden="true" className="absolute -bottom-3 -right-3 h-12 w-12 rounded-2xl bg-fuchsia-300/70 blur-2xl" />
          </div>
        </div>
      </section>

      {/* Featured Upcoming Events */}
      <section
        aria-labelledby="featured-events-heading"
        className="relative isolate overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-violet-50 p-5 shadow-sm sm:p-7"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-14 h-48 w-48 rounded-full bg-pink-200/50 blur-3xl" />
        {upcomingEvents.length === 0 ? (
          <div className="relative grid gap-5 rounded-2xl border border-rose-100 bg-white/85 p-5 shadow-sm sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6 sm:p-6">
            <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-white to-rose-100 text-rose-600 shadow-md shadow-rose-100 ring-1 ring-rose-100">
              <Calendar className="h-7 w-7" strokeWidth={1.7} aria-hidden="true" />
              <Sparkles className="absolute -right-1 -top-1 h-5 w-5 fill-amber-200 text-amber-500" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="featured-events-heading"
                  className="font-editorial text-xl font-bold text-zinc-900 sm:text-2xl"
                >
                  Featured Upcoming Events
                </h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-gradient-to-r from-white to-rose-100 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-rose-800 shadow-sm">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-rose-600 shadow-xs">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                  </span>
                  Campus calendar
                </span>
              </div>
              <p className="mt-1 text-sm text-zinc-600">
                Don&apos;t miss upcoming club nights, tech talks, and campus gatherings.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="rounded-full border border-rose-100 bg-rose-50/70 px-3 py-1 text-xs font-medium text-rose-700">Festivals</span>
                <span className="rounded-full border border-violet-100 bg-violet-50/70 px-3 py-1 text-xs font-medium text-violet-700">Club meetups</span>
                <span className="rounded-full border border-amber-100 bg-amber-50/70 px-3 py-1 text-xs font-medium text-amber-700">Workshops</span>
              </div>
            </div>
            <div className="sm:text-right">
              <h3 className="font-editorial text-lg font-bold text-zinc-900 sm:text-xl">
                Something fun could be next.
              </h3>
              <p className="mt-1 max-w-sm text-sm leading-relaxed text-zinc-600 sm:max-w-[220px]">
                No upcoming events are listed yet. Check back soon for what’s happening around campus.
              </p>
              <Link
                href="/events"
                className="group mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-rose-200 transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-pink-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200"
              >
                View all events
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="relative mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-gradient-to-r from-white to-rose-100 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[0.12em] text-rose-800 shadow-sm">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-rose-600 shadow-xs">
                    <Calendar className="h-3 w-3" aria-hidden="true" />
                  </span>
                  Campus calendar
                </span>
                <h2 id="featured-events-heading" className="font-editorial text-2xl font-bold text-zinc-900 sm:text-3xl">
                  Featured Upcoming Events
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  Don&apos;t miss upcoming club nights, tech talks, and campus gatherings.
                </p>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-rose-200 transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-pink-700"
              >
                View all events <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-3">
              {upcomingEvents.map((event) => (
                <EventCard key={event.id} event={event} isUpcoming={true} />
              ))}
            </div>
          </>
        )}
      </section>

      {/* Recent Approved Confessions Preview */}
      <section
        aria-labelledby="recent-confessions-heading"
        className="space-y-5"
      >
        <div className="relative isolate overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-rose-50 via-white to-violet-50 p-5 shadow-sm sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full bg-pink-200/55 blur-3xl"
          />
          <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/85 px-3 py-1 text-xs font-bold uppercase tracking-wide text-rose-800 shadow-sm">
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
              className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-rose-200 transition duration-200 hover:-translate-y-0.5 hover:from-rose-600 hover:to-pink-700 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200 sm:w-auto"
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
          <div className="relative isolate overflow-hidden rounded-3xl border border-rose-200 bg-gradient-to-br from-rose-50 via-white to-pink-100 px-6 py-10 text-center shadow-sm shadow-rose-100 sm:px-10">
            <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 h-36 w-36 rounded-full bg-fuchsia-200/55 blur-3xl" />
            <div className="relative mx-auto max-w-xl">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-rose-600 shadow-sm ring-1 ring-rose-100">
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
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-rose-200 transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-pink-700"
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
                className="flex flex-col justify-between rounded-2xl border border-rose-100 border-l-4 border-l-rose-400 bg-white p-6 shadow-sm shadow-rose-100/70 transition-shadow hover:shadow-md"
              >
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-900 sm:text-base">
                  &ldquo;{c.confessionText}&rdquo;
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-zinc-500">
                  <span className="font-mono text-rose-700">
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
