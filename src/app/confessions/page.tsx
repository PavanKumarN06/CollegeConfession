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
    <div className="mx-auto max-w-5xl space-y-10 bg-gradient-to-b from-rose-50/60 via-white to-white px-4 py-8 sm:space-y-12 sm:px-6 sm:py-12">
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
