import type { Metadata } from "next";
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
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-10 sm:px-6 sm:py-12">
      <header className="max-w-3xl">
        <h1 className="font-editorial text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          Campus Confessions
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-zinc-600">
          Share what&apos;s on your mind or browse confessions approved by
          campus moderators.
        </p>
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
