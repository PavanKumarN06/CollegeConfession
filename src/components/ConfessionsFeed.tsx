"use client";

import { useMemo, useState } from "react";
import { MessageSquareQuote, Search } from "lucide-react";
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
          <h2
            id="public-feed-heading"
            className="font-editorial text-2xl font-bold text-zinc-900"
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
            className="w-full rounded-xl border border-[#E6DFD3] bg-white py-2 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CFC0] bg-white p-10 text-center">
          <MessageSquareQuote
            className="mx-auto h-9 w-9 text-zinc-400"
            aria-hidden="true"
          />
          <h3 className="mt-3 text-base font-semibold text-zinc-900">
            {total === 0
              ? "No published confessions yet"
              : "No confessions match your search"}
          </h3>
          <p className="mt-1 text-sm text-zinc-600">
            {total === 0
              ? "Be the first to share a campus thought using the form above."
              : "Try clearing your search term to see all published confessions."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs transition-shadow hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1.5 font-mono font-medium text-indigo-800">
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
