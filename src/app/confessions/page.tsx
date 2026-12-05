import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquarePlus, Sparkles } from "lucide-react";
import { ConfessionSubmitForm } from "@/components/ConfessionSubmitForm";
import { ConfessionsFeed } from "@/components/ConfessionsFeed";
import { getStorageStats, listPublicConfessions } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confessions",
  description:
    "Submit an anonymous-to-public college confession and read approved campus confessions.",
};

export default async function ConfessionsPage() {
  const [stats, { confessions, total }] = await Promise.all([
    getStorageStats(),
    listPublicConfessions(60, 0),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-10 bg-gradient-to-b from-rose-50/60 via-white to-white px-4 py-8 sm:space-y-12 sm:px-6 sm:py-12">
      <header className="relative isolate overflow-hidden rounded-3xl border border-rose-100 bg-gradient-to-br from-white via-rose-50 to-violet-50 p-6 shadow-sm shadow-rose-100/70 sm:p-9">
        <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-pink-200/50 blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-rose-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
            Your campus, your voice
          </span>
          <h1 className="font-editorial mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl">
            Campus Confessions
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-700 sm:text-lg">
            Share a little moment, a big feeling, or a shout-out to someone who
            made your day. Browse stories shared by your campus community, too.
          </p>
          <Link
            href="#submit"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-pink-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-rose-200 transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-pink-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-200"
          >
            <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
            Write your confession
          </Link>
        </div>
      </header>

      <ConfessionSubmitForm
        maxConfessionLength={stats.maxConfessionLength}
        retentionDays={stats.retentionDays}
        isFull={stats.isFull}
        totalSubmissions={stats.totalSubmissions}
        maxSubmissions={stats.maxSubmissions}
      />

      <ConfessionsFeed confessions={confessions} total={total} />
    </div>
  );
}
