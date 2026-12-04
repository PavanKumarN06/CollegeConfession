"use client";

import { useState } from "react";
import {
  Calendar,
  Edit3,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Plus,
  Trash2,
} from "lucide-react";
import type { AdminEvent, EventLocationType } from "@/lib/types";

interface Props {
  events: AdminEvent[];
  maxImageSizeKb: number;
  isImageStorageFull: boolean;
  onRefresh: () => Promise<void>;
}

const EMPTY_FORM = {
  title: "",
  description: "",
  eventDate: "",
  startTime: "17:00",
  endTime: "19:00",
  locationType: "in_person" as EventLocationType,
  venueOrLink: "",
  registrationInfo: "",
  registrationUrl: "",
  organizerContact: "",
  posterExternalUrl: "",
  isPublished: true,
};

export function AdminEventsTab({
  events,
  maxImageSizeKb,
  isImageStorageFull,
  onRefresh,
}: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [posterFile, setPosterFile] = useState<File | null>(null);
  const [removePoster, setRemovePoster] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  function startCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setPosterFile(null);
    setRemovePoster(false);
    setFeedback(null);
  }

  function startEdit(ev: AdminEvent) {
    setEditingId(ev.id);
    setForm({
      title: ev.title,
      description: ev.description,
      eventDate: ev.eventDate,
      startTime: ev.startTime,
      endTime: ev.endTime,
      locationType: ev.locationType,
      venueOrLink: ev.venueOrLink,
      registrationInfo: ev.registrationInfo,
      registrationUrl: ev.registrationUrl ?? "",
      organizerContact: ev.organizerContact ?? "",
      posterExternalUrl: ev.posterExternalUrl ?? "",
      isPublished: ev.isPublished,
    });
    setPosterFile(null);
    setRemovePoster(false);
    setFeedback(null);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setPosterFile(null);
      return;
    }
    const maxBytes = maxImageSizeKb * 1024;
    if (file.size > maxBytes) {
      setFeedback({
        type: "err",
        text: `Poster image is ${Math.round(file.size / 1024)} KB, which exceeds the configured limit of ${maxImageSizeKb} KB.`,
      });
      e.target.value = "";
      setPosterFile(null);
      return;
    }
    setFeedback(null);
    setPosterFile(file);
    setRemovePoster(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const fd = new FormData();
      fd.set("title", form.title);
      fd.set("description", form.description);
      fd.set("eventDate", form.eventDate);
      fd.set("startTime", form.startTime);
      fd.set("endTime", form.endTime);
      fd.set("locationType", form.locationType);
      fd.set("venueOrLink", form.venueOrLink);
      fd.set("registrationInfo", form.registrationInfo);
      fd.set("registrationUrl", form.registrationUrl);
      fd.set("organizerContact", form.organizerContact);
      fd.set("posterExternalUrl", form.posterExternalUrl);
      fd.set("isPublished", String(form.isPublished));
      fd.set("removePoster", String(removePoster));
      if (posterFile) {
        fd.set("posterFile", posterFile);
      }

      const url = editingId
        ? `/api/admin/events/${editingId}`
        : "/api/admin/events";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, { method, body: fd });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error ?? "Unable to save event.",
        });
        return;
      }

      await onRefresh();
      startCreate();
      setFeedback({
        type: "ok",
        text: editingId
          ? "College event updated."
          : "College event created.",
      });
    } catch {
      setFeedback({ type: "err", text: "Network error saving event." });
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(ev: AdminEvent) {
    setBusyId(ev.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/events/${ev.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: ev.title,
          description: ev.description,
          eventDate: ev.eventDate,
          startTime: ev.startTime,
          endTime: ev.endTime,
          locationType: ev.locationType,
          venueOrLink: ev.venueOrLink,
          registrationInfo: ev.registrationInfo,
          registrationUrl: ev.registrationUrl ?? "",
          organizerContact: ev.organizerContact ?? "",
          posterExternalUrl: ev.posterExternalUrl ?? "",
          isPublished: !ev.isPublished,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error ?? "Unable to update event status.",
        });
        return;
      }
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(ev: AdminEvent) {
    if (
      !window.confirm(
        `Delete "${ev.title}" permanently? This will also remove any uploaded poster and log the deletion.`
      )
    ) {
      return;
    }
    setBusyId(ev.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/events/${ev.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setFeedback({
          type: "err",
          text: data.error ?? "Unable to delete event.",
        });
        return;
      }
      if (editingId === ev.id) {
        startCreate();
      }
      await onRefresh();
      setFeedback({ type: "ok", text: `Deleted event "${ev.title}".` });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Create / Edit Form */}
      <section className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs lg:col-span-5">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-bold text-zinc-900">
            {editingId ? "Edit College Event" : "Create College Event"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={startCreate}
              className="text-xs font-semibold text-indigo-800 hover:underline"
            >
              + New Event
            </button>
          )}
        </div>

        <p className="mt-1 text-xs text-zinc-600">
          Do not enter any admin&apos;s personal name. Use a club, department,
          or official college contact when needed.
        </p>

        {feedback && (
          <div
            role="status"
            className={`mt-4 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              feedback.type === "ok"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-rose-200 bg-rose-50 text-rose-900"
            }`}
          >
            {feedback.text}
          </div>
        )}

        <form onSubmit={handleSave} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Event Title <span className="text-rose-700">*</span>
            </label>
            <input
              type="text"
              required
              maxLength={140}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Campus Open Mic Night"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Description <span className="text-rose-700">*</span>
            </label>
            <textarea
              rows={3}
              required
              maxLength={3000}
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Share agenda, highlights, and who can attend..."
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-zinc-900"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-zinc-900">
                Date <span className="text-rose-700">*</span>
              </label>
              <input
                type="date"
                required
                value={form.eventDate}
                onChange={(e) =>
                  setForm({ ...form, eventDate: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs text-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-900">
                Start <span className="text-rose-700">*</span>
              </label>
              <input
                type="time"
                required
                value={form.startTime}
                onChange={(e) =>
                  setForm({ ...form, startTime: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs text-zinc-900"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-900">
                End <span className="text-rose-700">*</span>
              </label>
              <input
                type="time"
                required
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 px-2.5 py-2 text-xs text-zinc-900"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-zinc-900">
                Format
              </label>
              <select
                value={form.locationType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    locationType: e.target.value as EventLocationType,
                  })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-zinc-900"
              >
                <option value="in_person">In-Person</option>
                <option value="online">Online</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-900">
                Venue or Online Details <span className="text-rose-700">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={240}
                value={form.venueOrLink}
                onChange={(e) =>
                  setForm({ ...form, venueOrLink: e.target.value })
                }
                placeholder="Auditorium B or Google Meet link"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-xs text-zinc-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Registration Instructions (Optional)
            </label>
            <input
              type="text"
              maxLength={500}
              value={form.registrationInfo}
              onChange={(e) =>
                setForm({ ...form, registrationInfo: e.target.value })
              }
              placeholder="e.g., Free entry with student ID; RSVP by Friday"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-xs text-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Registration Link (Optional https:// URL)
            </label>
            <input
              type="url"
              value={form.registrationUrl}
              onChange={(e) =>
                setForm({ ...form, registrationUrl: e.target.value })
              }
              placeholder="https://forms.gle/..."
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-xs text-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Optional Club / Department / College Contact
            </label>
            <input
              type="text"
              maxLength={140}
              value={form.organizerContact}
              onChange={(e) =>
                setForm({ ...form, organizerContact: e.target.value })
              }
              placeholder="e.g., Cultural Club — cultural@college.edu"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-xs text-zinc-900"
            />
            <p className="mt-0.5 text-[11px] text-zinc-500">
              Never include an admin&apos;s personal name.
            </p>
          </div>

          <div className="rounded-xl border border-stone-200 bg-[#FAF7F2] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-zinc-900">
              <span className="inline-flex items-center gap-1.5">
                <ImageIcon className="h-3.5 w-3.5 text-indigo-800" aria-hidden="true" />
                Optional Event Poster
              </span>
              <span className="text-[11px] font-normal text-zinc-600">
                Max {maxImageSizeKb} KB (PNG/JPG/WebP/GIF)
              </span>
            </div>

            {isImageStorageFull && (
              <p className="text-[11px] font-medium text-rose-800">
                Uploaded image storage is full. You can still paste an external
                image URL below or clear older posters.
              </p>
            )}

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="block w-full text-xs text-zinc-700 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-800 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-900"
            />

            <div>
              <label className="block text-[11px] font-medium text-zinc-700">
                Or External Poster Image URL (Optional https://)
              </label>
              <input
                type="url"
                value={form.posterExternalUrl}
                onChange={(e) =>
                  setForm({ ...form, posterExternalUrl: e.target.value })
                }
                placeholder="https://..."
                className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-zinc-900"
              />
            </div>

            {editingId && (
              <label className="flex items-center gap-2 text-xs text-zinc-700">
                <input
                  type="checkbox"
                  checked={removePoster}
                  onChange={(e) => setRemovePoster(e.target.checked)}
                />
                Remove existing uploaded poster
              </label>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) =>
                setForm({ ...form, isPublished: e.target.checked })
              }
            />
            Publish on public Events page
          </label>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {saving
              ? "Saving..."
              : editingId
                ? "Update Event"
                : "Create Event"}
          </button>
        </form>
      </section>

      {/* Events List */}
      <section className="space-y-4 lg:col-span-7">
        <div className="flex items-center justify-between">
          <h2 className="font-editorial text-xl font-bold text-zinc-900">
            Manage College Events ({events.length})
          </h2>
        </div>

        {events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8CFC0] bg-white p-10 text-center text-sm text-zinc-600">
            <Calendar
              className="mx-auto h-8 w-8 text-zinc-400"
              aria-hidden="true"
            />
            <p className="mt-2 font-medium text-zinc-800">
              No events created yet.
            </p>
            <p className="mt-1 text-xs">
              Use the form on the left to publish campus workshops, fests, or
              club meetups.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {events.map((ev) => {
              const isBusy = busyId === ev.id;
              return (
                <article
                  key={ev.id}
                  className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                            ev.isPublished
                              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                              : "border-stone-200 bg-stone-100 text-zinc-700"
                          }`}
                        >
                          {ev.isPublished ? "Published" : "Draft"}
                        </span>
                        <span className="text-xs font-medium text-zinc-600">
                          {ev.eventDate} &bull; {ev.startTime}–{ev.endTime}
                        </span>
                        {ev.hasUploadedPoster && (
                          <span className="rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-800">
                            Poster: {Math.round(ev.posterBytes / 1024)} KB
                          </span>
                        )}
                      </div>
                      <h3 className="font-editorial mt-1.5 text-lg font-bold text-zinc-900">
                        {ev.title}
                      </h3>
                      <p className="mt-1 text-xs text-zinc-600 line-clamp-2">
                        {ev.description}
                      </p>
                      <p className="mt-1.5 text-xs text-zinc-700">
                        <strong>Venue:</strong> {ev.venueOrLink}
                        {ev.organizerContact && (
                          <>
                            {" "}
                            &bull; <strong>Contact:</strong>{" "}
                            {ev.organizerContact}
                          </>
                        )}
                      </p>
                    </div>

                    {ev.posterUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={ev.posterUrl}
                        alt=""
                        className="h-16 w-24 rounded-lg border border-stone-200 object-cover"
                      />
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-3">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => startEdit(ev)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-zinc-800 hover:bg-stone-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => togglePublish(ev)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-900 hover:bg-indigo-100"
                    >
                      {ev.isPublished ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          Publish
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(ev)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-900 hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
