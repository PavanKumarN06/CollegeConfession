"use client";

import { useMemo, useState } from "react";
import { Calendar, Search } from "lucide-react";
import type { EventLocationType, PublicEvent } from "@/lib/types";
import { EventCard } from "./EventCard";

export function EventsCatalog({
  events,
  todayIso,
}: {
  events: PublicEvent[];
  todayIso: string;
}) {
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState<
    "all" | EventLocationType
  >("all");
  const [showPast, setShowPast] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((ev) => {
      if (locationFilter !== "all" && ev.locationType !== locationFilter) {
        return false;
      }
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.description.toLowerCase().includes(q) ||
        ev.venueOrLink.toLowerCase().includes(q) ||
        (ev.organizerContact ?? "").toLowerCase().includes(q)
      );
    });
  }, [events, search, locationFilter]);

  const upcomingEvents = filtered.filter((ev) => ev.eventDate >= todayIso);
  const pastEvents = filtered
    .filter((ev) => ev.eventDate < todayIso)
    .sort((a, b) => b.eventDate.localeCompare(a.eventDate));

  return (
    <div className="space-y-8">
      {/* Controls bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6DFD3] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title, venue, club..."
            aria-label="Search college events"
            className="w-full rounded-xl border border-stone-300 bg-[#FAF7F2] py-2 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by event format"
            value={locationFilter}
            onChange={(e) =>
              setLocationFilter(e.target.value as "all" | EventLocationType)
            }
            className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-zinc-800"
          >
            <option value="all">All formats</option>
            <option value="in_person">In-Person</option>
            <option value="online">Online</option>
            <option value="hybrid">Hybrid</option>
          </select>

          {pastEvents.length > 0 && (
            <button
              type="button"
              onClick={() => setShowPast((prev) => !prev)}
              className={`rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                showPast
                  ? "border-indigo-800 bg-indigo-50 text-indigo-900"
                  : "border-stone-300 bg-white text-zinc-700 hover:bg-stone-50"
              }`}
            >
              {showPast ? "Hide" : "Show"} Past Events ({pastEvents.length})
            </button>
          )}
        </div>
      </div>

      {/* Upcoming Events Section */}
      <section aria-labelledby="upcoming-events-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2
            id="upcoming-events-heading"
            className="font-editorial text-2xl font-bold text-zinc-900"
          >
            Upcoming College Events ({upcomingEvents.length})
          </h2>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CFC0] bg-white p-10 text-center">
            <Calendar
              className="mx-auto h-9 w-9 text-zinc-400"
              aria-hidden="true"
            />
            <h3 className="mt-3 text-base font-semibold text-zinc-900">
              No upcoming events found
            </h3>
            <p className="mt-1 text-sm text-zinc-600">
              Check back soon for new workshops, fests, and club meetups, or
              adjust your filters.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {upcomingEvents.map((event) => (
              <EventCard key={event.id} event={event} isUpcoming={true} />
            ))}
          </div>
        )}
      </section>

      {/* Past Events Section */}
      {showPast && pastEvents.length > 0 && (
        <section aria-labelledby="past-events-heading" className="space-y-4">
          <h2
            id="past-events-heading"
            className="font-editorial text-xl font-bold text-zinc-800"
          >
            Past Events ({pastEvents.length})
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {pastEvents.map((event) => (
              <EventCard key={event.id} event={event} isUpcoming={false} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
