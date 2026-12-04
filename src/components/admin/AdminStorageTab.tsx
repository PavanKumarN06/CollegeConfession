"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Database,
  HardDrive,
  History,
  Save,
  Trash2,
} from "lucide-react";
import type {
  DeletionLogEntry,
  StorageSettings,
  StorageStats,
} from "@/lib/types";

interface Props {
  stats: StorageStats;
  settings: StorageSettings;
  deletionLogs: DeletionLogEntry[];
  onRefresh: () => Promise<void>;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminStorageTab({
  stats,
  settings,
  deletionLogs,
  onRefresh,
}: Props) {
  const [form, setForm] = useState<StorageSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [runningAction, setRunningAction] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/storage", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error ?? "Unable to save settings.",
        });
        return;
      }
      await onRefresh();
      setFeedback({
        type: "ok",
        text: "Storage and retention settings updated.",
      });
    } catch {
      setFeedback({ type: "err", text: "Network error saving settings." });
    } finally {
      setSaving(false);
    }
  }

  async function runCleanup(
    action: "purge_expired" | "bulk_delete_status",
    status?: "rejected"
  ) {
    const confirmMsg =
      action === "purge_expired"
        ? `Purge ${stats.expiredCount} expired submission(s) past the retention period? This will be logged in the deletion audit log.`
        : `Delete all ${stats.countsByStatus.rejected} rejected submission(s)? This will be logged in the deletion audit log.`;

    if (!window.confirm(confirmMsg)) return;

    setRunningAction(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin/storage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, status }),
      });
      const data = (await res.json()) as {
        deletedCount?: number;
        error?: string;
      };
      if (!res.ok) {
        setFeedback({
          type: "err",
          text: data.error ?? "Cleanup action failed.",
        });
        return;
      }
      await onRefresh();
      setFeedback({
        type: "ok",
        text: `Removed ${data.deletedCount ?? 0} submission(s) and recorded entry in deletion audit log.`,
      });
    } catch {
      setFeedback({ type: "err", text: "Network error running cleanup." });
    } finally {
      setRunningAction(false);
    }
  }

  return (
    <div className="space-y-6">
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

      {/* Current Usage Cards */}
      <div className="grid gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="h-5 w-5 text-indigo-800" aria-hidden="true" />
              <h2 className="font-editorial text-lg font-bold text-zinc-900">
                Confession Storage Usage
              </h2>
            </div>
            {stats.isFull && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-900">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                Full (Paused)
              </span>
            )}
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs font-semibold text-zinc-800">
              <span>
                {stats.totalSubmissions} / {stats.maxSubmissions} saved
                submissions
              </span>
              <span>{stats.usagePercent}%</span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className={`h-full transition-all ${
                  stats.isFull ? "bg-rose-600" : "bg-indigo-700"
                }`}
                style={{ width: `${stats.usagePercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-600">
              Estimated text storage: {formatBytes(stats.estimatedSubmissionBytes)}{" "}
              &bull; Retention period: {stats.retentionDays} days
            </p>
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
            <div className="rounded-xl bg-amber-50 p-2 border border-amber-200">
              <div className="font-bold text-amber-950">
                {stats.countsByStatus.pending}
              </div>
              <div className="text-[11px] text-amber-900">Pending</div>
            </div>
            <div className="rounded-xl bg-sky-50 p-2 border border-sky-200">
              <div className="font-bold text-sky-950">
                {stats.countsByStatus.approved}
              </div>
              <div className="text-[11px] text-sky-900">Approved</div>
            </div>
            <div className="rounded-xl bg-emerald-50 p-2 border border-emerald-200">
              <div className="font-bold text-emerald-950">
                {stats.countsByStatus.published}
              </div>
              <div className="text-[11px] text-emerald-900">Published</div>
            </div>
            <div className="rounded-xl bg-rose-50 p-2 border border-rose-200">
              <div className="font-bold text-rose-950">
                {stats.countsByStatus.rejected}
              </div>
              <div className="text-[11px] text-rose-900">Rejected</div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <HardDrive
                className="h-5 w-5 text-indigo-800"
                aria-hidden="true"
              />
              <h2 className="font-editorial text-lg font-bold text-zinc-900">
                Event Image Storage Usage
              </h2>
            </div>
            <span className="text-xs font-medium text-zinc-600">
              {stats.postersCount} uploaded poster(s)
            </span>
          </div>

          <div className="mt-4">
            <div className="flex justify-between text-xs font-semibold text-zinc-800">
              <span>
                {formatBytes(stats.totalImageBytes)} /{" "}
                {stats.maxTotalImageStorageMb} MB cap
              </span>
              <span>{stats.imageUsagePercent}%</span>
            </div>
            <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className={`h-full transition-all ${
                  stats.isImageStorageFull ? "bg-rose-600" : "bg-orange-600"
                }`}
                style={{ width: `${stats.imageUsagePercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-zinc-600">
              Max single poster upload: {stats.maxImageSizeKb} KB &bull; Total
              events: {stats.totalEvents} ({stats.publishedEvents} published)
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={runningAction || stats.expiredCount === 0}
              onClick={() => runCleanup("purge_expired")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-stone-300"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Purge Expired ({stats.expiredCount})
            </button>
            <button
              type="button"
              disabled={runningAction || stats.countsByStatus.rejected === 0}
              onClick={() => runCleanup("bulk_delete_status", "rejected")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-900 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear Rejected ({stats.countsByStatus.rejected})
            </button>
          </div>
        </section>
      </div>

      {/* Configurable Controls */}
      <section className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs">
        <h2 className="font-editorial text-xl font-bold text-zinc-900">
          Configurable Storage &amp; Retention Limits
        </h2>
        <p className="mt-1 text-xs text-zinc-600">
          Adjust free-tier safety caps. When saved submissions reach Max Saved
          Submissions, new submissions pause automatically with a clear notice.
        </p>

        <form
          onSubmit={handleSaveSettings}
          className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
        >
          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Max Saved Submissions
            </label>
            <input
              type="number"
              min={1}
              max={10000}
              required
              value={form.maxSubmissions}
              onChange={(e) =>
                setForm({
                  ...form,
                  maxSubmissions: Number.parseInt(e.target.value, 10) || 1,
                })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Max Confession Length
            </label>
            <input
              type="number"
              min={100}
              max={5000}
              required
              value={form.maxConfessionLength}
              onChange={(e) =>
                setForm({
                  ...form,
                  maxConfessionLength:
                    Number.parseInt(e.target.value, 10) || 100,
                })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Retention Period (Days)
            </label>
            <input
              type="number"
              min={1}
              max={365}
              required
              value={form.retentionDays}
              onChange={(e) =>
                setForm({
                  ...form,
                  retentionDays: Number.parseInt(e.target.value, 10) || 1,
                })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Max Image Size (KB)
            </label>
            <input
              type="number"
              min={50}
              max={4096}
              required
              value={form.maxImageSizeKb}
              onChange={(e) =>
                setForm({
                  ...form,
                  maxImageSizeKb: Number.parseInt(e.target.value, 10) || 50,
                })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-zinc-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-900">
              Total Image Cap (MB)
            </label>
            <input
              type="number"
              min={1}
              max={200}
              required
              value={form.maxTotalImageStorageMb}
              onChange={(e) =>
                setForm({
                  ...form,
                  maxTotalImageStorageMb:
                    Number.parseInt(e.target.value, 10) || 1,
                })
              }
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-zinc-900"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-5 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900 disabled:opacity-50"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? "Saving..." : "Save Storage Limits"}
            </button>
          </div>
        </form>
      </section>

      {/* Deletion Audit Log */}
      <section className="rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-800" aria-hidden="true" />
          <h2 className="font-editorial text-xl font-bold text-zinc-900">
            Deletion Audit Log
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-600">
          Every manual deletion, bulk cleanup, and retention purge is logged
          here so records are never deleted silently.
        </p>

        {deletionLogs.length === 0 ? (
          <p className="mt-4 text-xs text-zinc-500">
            No deletion events recorded yet.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 text-zinc-500">
                  <th className="py-2 pr-4 font-semibold">Timestamp</th>
                  <th className="py-2 pr-4 font-semibold">Action</th>
                  <th className="py-2 pr-4 font-semibold">Count</th>
                  <th className="py-2 pr-4 font-semibold">Actor</th>
                  <th className="py-2 font-semibold">Reason</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-zinc-800">
                {deletionLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-zinc-600">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">{log.action}</td>
                    <td className="py-2.5 pr-4 font-semibold">
                      {log.deletedCount}
                    </td>
                    <td className="py-2.5 pr-4">{log.performedBy}</td>
                    <td className="py-2.5">{log.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
