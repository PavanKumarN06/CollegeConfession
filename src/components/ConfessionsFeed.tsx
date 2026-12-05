"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, MessageSquareQuote, Search, Sparkles } from "lucide-react";
import type { PublicConfession } from "@/lib/types";

export function ConfessionsFeed({
  confessions,
  total,
}: {
  confessions: PublicConfession[];
  total: number;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return confessions;
    return confessions.filter((c) =>
      c.confessionText.toLowerCase().includes(q)
    );
  }, [confessions, query]);

  return (
    <section aria-labelledby="public-feed-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-100 bg-violet-50 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-violet-800">
            <Sparkles className="h-3.5 w-3.5 text-violet-500" aria-hidden="true" />
            Campus voices
          </span>
          <h2
            id="public-feed-heading"
            className="font-editorial mt-2 text-2xl font-bold text-zinc-900 sm:text-3xl"
          >
            Public Confessions Feed
          </h2>
          <p className="mt-1 text-sm text-zinc-600">
            Showing {filtered.length} of {total} approved campus confessions.
            Submitter identities are never published.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search confessions..."
            aria-label="Search public confessions"
            className="w-full rounded-xl border border-rose-200 bg-white py-2.5 pr-3 pl-9 text-sm text-zinc-900 shadow-xs placeholder:text-zinc-400 focus:border-rose-400 focus:outline-none focus:ring-4 focus:ring-rose-100"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="relative isolate overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-violet-50 px-6 py-10 text-center shadow-sm sm:px-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full bg-pink-200/50 blur-3xl" />
          <div className="relative mx-auto max-w-xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-rose-600 shadow-md shadow-rose-100 ring-1 ring-rose-100">
              <MessageSquareQuote className="h-7 w-7" aria-hidden="true" />
            </span>
            <h3 className="font-editorial mt-4 text-xl font-bold text-zinc-900 sm:text-2xl">
              {total === 0
                ? "The first story could be yours."
                : "No confessions match your search."}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              {total === 0
                ? "Be the first to share a campus thought using the form above."
                : "Try clearing your search term to see all published confessions."}
            </p>
            {total === 0 && (
              <Link
                href="#submit"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-rose-200 transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-pink-700"
              >
                Share the first story <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-rose-100 border-l-4 border-l-rose-400 bg-white p-6 shadow-sm shadow-rose-100/60 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1.5 font-mono font-medium text-rose-700">
                    #{item.id.slice(0, 6)}
                  </span>
                  <time dateTime={item.publishedAt}>
                    {new Date(item.publishedAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </time>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-900 sm:text-base">
                  {item.confessionText}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-[11px] text-zinc-500">
                <span>Anonymous to public</span>
                {item.isEdited && <span>Lightly edited for privacy</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
