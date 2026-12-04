import type { Metadata } from "next";
import { EventsCatalog } from "@/components/EventsCatalog";
import { listPublicEvents } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "College Events",
  description:
    "Browse upcoming and past college events, workshops, club meetups, and campus activities.",
};

export default async function EventsPage() {
  const events = await listPublicEvents({ upcomingOnly: false, limit: 150 });
  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-12">
      <header className="max-w-3xl">
        <h1 className="font-editorial text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
          College Events
        </h1>
        <p className="mt-2.5 text-base leading-relaxed text-zinc-600">
          Discover upcoming student club gatherings, academic talks, cultural
          nights, and campus workshops. Event contacts belong to official clubs
          or college departments.
        </p>
      </header>

      <EventsCatalog events={events} todayIso={todayIso} />
    </div>
  );
}
