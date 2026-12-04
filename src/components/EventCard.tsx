import { Calendar, Clock, ExternalLink, Mail, MapPin } from "lucide-react";
import type { PublicEvent } from "@/lib/types";

function formatEventDateParts(isoDate: string): {
  month: string;
  day: string;
  full: string;
} {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return { month: "DATE", day: "--", full: isoDate };
  }
  return {
    month: date.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
    day: date.toLocaleDateString("en-US", { day: "2-digit" }),
    full: date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
  };
}

function formatLocationBadge(locationType: PublicEvent["locationType"]): {
  label: string;
  className: string;
} {
  if (locationType === "online") {
    return {
      label: "Online",
      className: "bg-sky-50 text-sky-900 border-sky-200",
    };
  }
  if (locationType === "hybrid") {
    return {
      label: "Hybrid",
      className: "bg-violet-50 text-violet-900 border-violet-200",
    };
  }
  return {
    label: "In-Person",
    className: "bg-emerald-50 text-emerald-900 border-emerald-200",
  };
}

export function EventCard({
  event,
  isUpcoming,
}: {
  event: PublicEvent;
  isUpcoming: boolean;
}) {
  const dateParts = formatEventDateParts(event.eventDate);
  const locationBadge = formatLocationBadge(event.locationType);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#E6DFD3] bg-white shadow-sm transition-shadow hover:shadow-md">
      {event.posterUrl && (
        <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-[#E6DFD3] bg-stone-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={event.posterUrl}
            alt={`${event.title} event poster`}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-13 w-13 shrink-0 flex-col items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-900">
              <span className="text-[10px] font-bold tracking-wider">
                {dateParts.month}
              </span>
              <span className="text-lg leading-none font-bold">
                {dateParts.day}
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                    isUpcoming
                      ? "border-orange-200 bg-orange-50 text-orange-900"
                      : "border-stone-200 bg-stone-100 text-zinc-600"
                  }`}
                >
                  {isUpcoming ? "Upcoming" : "Past Event"}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${locationBadge.className}`}
                >
                  {locationBadge.label}
                </span>
              </div>
              <h3 className="font-editorial mt-1.5 text-xl font-bold text-zinc-900">
                {event.title}
              </h3>
            </div>
          </div>
        </div>

        <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-700">
          {event.description}
        </p>

        <dl className="mt-5 space-y-2 rounded-xl bg-[#FAF7F2] p-3.5 text-xs text-zinc-700 border border-[#E6DFD3]">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-indigo-800" aria-hidden="true" />
            <dt className="sr-only">Date</dt>
            <dd className="font-medium text-zinc-900">{dateParts.full}</dd>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0 text-indigo-800" aria-hidden="true" />
            <dt className="sr-only">Time</dt>
            <dd>
              {event.startTime} – {event.endTime}
            </dd>
          </div>
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-800" aria-hidden="true" />
            <dt className="sr-only">Venue or Link</dt>
            <dd className="break-words">{event.venueOrLink}</dd>
          </div>
          {event.organizerContact && (
            <div className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-indigo-800" aria-hidden="true" />
              <dt className="sr-only">Club or Department Contact</dt>
              <dd>{event.organizerContact}</dd>
            </div>
          )}
        </dl>

        {(event.registrationInfo || event.registrationUrl) && (
          <div className="mt-4 flex flex-col gap-2 border-t border-[#E6DFD3] pt-4">
            {event.registrationInfo && (
              <p className="text-xs leading-relaxed text-zinc-700">
                <strong className="text-zinc-900">Registration:</strong>{" "}
                {event.registrationInfo}
              </p>
            )}
            {event.registrationUrl && (
              <div>
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-900"
                >
                  Register / Event Link
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
