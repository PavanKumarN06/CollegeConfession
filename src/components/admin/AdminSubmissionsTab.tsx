"use client";

import { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Globe,
  Search,
  Send,
  Shield,
  Trash2,
  XCircle,
} from "lucide-react";
import type {
  AdminSubmission,
  SocialPlatformStatus,
  SubmissionStatus,
} from "@/lib/types";

const STATUS_BADGE: Record<SubmissionStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-900",
  approved: "border-sky-200 bg-sky-50 text-sky-900",
  published: "border-emerald-200 bg-emerald-50 text-emerald-900",
  rejected: "border-rose-200 bg-rose-50 text-rose-900",
};

interface Props {
  submissions: AdminSubmission[];
  socialPlatforms: SocialPlatformStatus[];
  maxConfessionLength: number;
  onRefresh: () => Promise<void>;
}

export function AdminSubmissionsTab({
  submissions,
  socialPlatforms,
  maxConfessionLength,
  onRefresh,
}: Props) {
  const [statusFilter, setStatusFilter] = useState<"all" | SubmissionStatus>(
    "all"
  );
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.confessionText.toLowerCase().includes(q) ||
        s.submitterName.toLowerCase().includes(q) ||
        s.submitterContact.toLowerCase().includes(q)
      );
    });
  }, [submissions, statusFilter, search]);

  async function updateSubmission(
    id: string,
    payload: {
      status?: SubmissionStatus;
      confessionText?: string;
      adminNotes?: string;
    }
  ) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/submissions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error ?? "Failed to update submission.",
        });
        return;
      }
      setEditingId(null);
      await onRefresh();
      setFeedback({ type: "ok", text: "Submission updated." });
    } catch {
      setFeedback({ type: "err", text: "Network error updating submission." });
    } finally {
      setBusyId(null);
    }
  }

  async function deleteSubmission(id: string) {
    if (
      !window.confirm(
        "Delete this submission permanently? This deletion will be recorded in the audit log."
      )
    ) {
      return;
    }

    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/submissions/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "Manual admin deletion from queue" }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setFeedback({
          type: "err",
          text: data.error ?? "Failed to delete submission.",
        });
        return;
      }
      await onRefresh();
      setFeedback({
        type: "ok",
        text: "Submission deleted and recorded in deletion audit log.",
      });
    } catch {
      setFeedback({ type: "err", text: "Network error deleting submission." });
    } finally {
      setBusyId(null);
    }
  }

  async function copyCleanConfessionText(item: AdminSubmission) {
    try {
      // Strictly copies ONLY confessionText — never submitter name, email, or metadata.
      await navigator.clipboard.writeText(item.confessionText);
      setCopiedId(item.id);
      setFeedback({
        type: "ok",
        text: "Copied approved confession text only (submitter details excluded).",
      });
      setTimeout(() => {
        setCopiedId((curr) => (curr === item.id ? null : curr));
      }, 2500);
    } catch {
      setFeedback({
        type: "err",
        text: "Clipboard access blocked by browser. Select and copy the confession text manually.",
      });
    }
  }

  async function shareToPlatform(
    id: string,
    platform: "bluesky" | "mastodon" | "discord"
  ) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/submissions/${id}/share`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error ?? "Social sharing failed.",
        });
        return;
      }
      await onRefresh();
      setFeedback({
        type: "ok",
        text: data.message ?? "Shared confession text to social platform.",
      });
    } catch {
      setFeedback({
        type: "err",
        text: "Network error during social sharing.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Filter & Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6DFD3] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "pending", "approved", "published", "rejected"] as const).map(
            (status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  statusFilter === status
                    ? "bg-indigo-800 text-white"
                    : "bg-[#FAF7F2] text-zinc-700 hover:bg-stone-200/70"
                }`}
              >
                {status}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search text or submitter..."
            className="w-full rounded-xl border border-stone-300 bg-[#FAF7F2] py-2 pr-3 pl-9 text-xs text-zinc-900"
          />
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D8CFC0] bg-white p-10 text-center text-sm text-zinc-600">
          No submissions match the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isEditing = editingId === item.id;
            const isBusy = busyId === item.id;
            const canShare =
              item.status === "approved" || item.status === "published";

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-[#E6DFD3] bg-white p-5 shadow-xs sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${STATUS_BADGE[item.status]}`}
                    >
                      {item.status}
                    </span>
                    <span className="font-mono text-xs text-zinc-500">
                      ID: {item.id.slice(0, 8)}
                    </span>
                    {item.isEdited && (
                      <span className="rounded-md bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
                        Edited by admin
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500">
                    Submitted{" "}
                    {new Date(item.createdAt).toLocaleString("en-US", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    &bull; Expires{" "}
                    {new Date(item.expiresAt).toLocaleDateString()}
                  </div>
                </div>

                {/* Private Submitter Details */}
                <div className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-indigo-950">
                    <Shield className="h-3.5 w-3.5 text-indigo-800" aria-hidden="true" />
                    Private Submitter Details (Admin Only — Never Public)
                  </div>
                  <div className="mt-1.5 grid gap-2 text-zinc-800 sm:grid-cols-3">
                    <div>
                      <span className="text-zinc-500">Name:</span>{" "}
                      <strong>{item.submitterName}</strong>
                    </div>
                    <div className="break-all">
                      <span className="text-zinc-500">Email / Phone:</span>{" "}
                      <strong>{item.submitterContact}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500">Method:</span>{" "}
                      <strong>
                        {item.authProvider === "google"
                          ? "Google Sign-In Prefill"
                          : "Direct Web Form"}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Confession Content or Editor */}
                {isEditing ? (
                  <div className="mt-4 space-y-3 rounded-xl border border-stone-200 bg-[#FAF7F2] p-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-800">
                        Edit Confession Text ({editText.length}/
                        {maxConfessionLength})
                      </label>
                      <textarea
                        rows={4}
                        maxLength={maxConfessionLength}
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-white p-3 text-sm text-zinc-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-800">
                        Internal Admin Notes (Never Public)
                      </label>
                      <input
                        type="text"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Optional moderation note..."
                        className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-zinc-900"
                      />
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          updateSubmission(item.id, {
                            confessionText: editText,
                            adminNotes: editNotes,
                          })
                        }
                        className="rounded-lg bg-indigo-800 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-900 disabled:opacity-50"
                      >
                        Save Edits
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-stone-100"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4">
                    <p className="whitespace-pre-line rounded-xl border border-stone-200 bg-[#FAF7F2] p-4 text-sm leading-relaxed text-zinc-900">
                      {item.confessionText}
                    </p>
                    {item.adminNotes && (
                      <p className="mt-2 text-xs text-zinc-600">
                        <strong>Admin notes:</strong> {item.adminNotes}
                      </p>
                    )}
                  </div>
                )}

                {/* Moderation Actions */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {item.status !== "published" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        updateSubmission(item.id, { status: "published" })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                    >
                      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                      Approve &amp; Publish
                    </button>
                  )}

                  {item.status !== "approved" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        updateSubmission(item.id, { status: "approved" })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {item.status === "published"
                        ? "Unpublish (Keep Approved)"
                        : "Approve Only"}
                    </button>
                  )}

                  {item.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() =>
                        updateSubmission(item.id, { status: "rejected" })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Reject
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setEditingId(item.id);
                      setEditText(item.confessionText);
                      setEditNotes(item.adminNotes);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-stone-100 disabled:opacity-50"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => deleteSubmission(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>

                {/* Social Sharing Panel (Approved / Published only, text-only!) */}
                {canShare && (
                  <div className="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-zinc-900">
                        Social Sharing (Confession Text Only — Zero Submitter
                        Info)
                      </p>
                      {item.socialPlatforms.length > 0 && (
                        <span className="text-[11px] text-emerald-800 font-medium">
                          Auto-posted to: {item.socialPlatforms.join(", ")}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => copyCleanConfessionText(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {copiedId === item.id
                          ? "Copied Confession Text!"
                          : "Copy Text for Manual Posting"}
                      </button>

                      {socialPlatforms.map((platform) => (
                        <button
                          key={platform.id}
                          type="button"
                          disabled={!platform.configured || isBusy}
                          title={
                            platform.configured
                              ? `Post approved confession text to ${platform.name}`
                              : `${platform.name} is not configured in environment variables`
                          }
                          onClick={() => shareToPlatform(item.id, platform.id)}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                            platform.configured
                              ? "border-indigo-300 bg-white text-indigo-900 hover:bg-indigo-50"
                              : "cursor-not-allowed border-stone-200 bg-stone-100 text-zinc-400"
                          }`}
                        >
                          <Send className="h-3 w-3" aria-hidden="true" />
                          {platform.name.split(" ")[0]}
                          {!platform.configured && " (Unconfigured)"}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
