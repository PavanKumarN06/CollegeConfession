"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Cloud,
  Database,
  LogOut,
  MessageSquareQuote,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import type {
  AdminEvent,
  AdminSubmission,
  DeletionLogEntry,
  SocialPlatformStatus,
  StorageSettings,
  StorageStats,
} from "@/lib/types";
import { AdminSubmissionsTab } from "./AdminSubmissionsTab";
import { AdminEventsTab } from "./AdminEventsTab";
import { AdminStorageTab } from "./AdminStorageTab";

type TabId = "submissions" | "events" | "storage" | "integrations";

interface Props {
  adminUsername: string;
  initialSubmissions: AdminSubmission[];
  initialEvents: AdminEvent[];
  initialStats: StorageStats;
  initialSettings: StorageSettings;
  initialDeletionLogs: DeletionLogEntry[];
  socialPlatforms: SocialPlatformStatus[];
  googleConfigured: boolean;
  dbMode: "local-sqlite" | "turso-remote";
}

export function AdminDashboardClient({
  adminUsername,
  initialSubmissions,
  initialEvents,
  initialStats,
  initialSettings,
  initialDeletionLogs,
  socialPlatforms,
  googleConfigured,
  dbMode,
}: Props) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabId>("submissions");
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [events, setEvents] = useState(initialEvents);
  const [stats, setStats] = useState(initialStats);
  const [settings, setSettings] = useState(initialSettings);
  const [deletionLogs, setDeletionLogs] = useState(initialDeletionLogs);
  const [platforms, setPlatforms] = useState(socialPlatforms);
  const [refreshing, setRefreshing] = useState(false);

  async function refreshAll() {
    setRefreshing(true);
    try {
      const [subRes, evRes, stRes] = await Promise.all([
        fetch("/api/admin/submissions"),
        fetch("/api/admin/events"),
        fetch("/api/admin/storage"),
      ]);

      if (subRes.status === 401 || evRes.status === 401 || stRes.status === 401) {
        router.refresh();
        return;
      }

      if (subRes.ok) {
        const subJson = (await subRes.json()) as {
          submissions: AdminSubmission[];
          socialPlatforms: SocialPlatformStatus[];
        };
        setSubmissions(subJson.submissions);
        setPlatforms(subJson.socialPlatforms);
      }
      if (evRes.ok) {
        const evJson = (await evRes.json()) as { events: AdminEvent[] };
        setEvents(evJson.events);
      }
      if (stRes.ok) {
        const stJson = (await stRes.json()) as {
          stats: StorageStats;
          settings: StorageSettings;
          deletionLogs: DeletionLogEntry[];
        };
        setStats(stJson.stats);
        setSettings(stJson.settings);
        setDeletionLogs(stJson.deletionLogs);
      }
    } finally {
      setRefreshing(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-800 uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Protected Moderation Console
          </div>
          <h1 className="font-editorial mt-1 text-2xl font-bold text-zinc-900 sm:text-3xl">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-xs text-zinc-600">
            Signed in as <strong>{adminUsername}</strong> &bull; Pending
            confessions: <strong>{stats.countsByStatus.pending}</strong> &bull;
            Published events: <strong>{stats.publishedEvents}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={refreshAll}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-[#FAF7F2] px-3.5 py-2 text-xs font-semibold text-zinc-800 hover:bg-stone-200/70 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Admin dashboard sections"
        className="flex flex-wrap gap-2 rounded-2xl border border-[#E6DFD3] bg-white p-2 shadow-xs"
      >
        <button
          role="tab"
          aria-selected={activeTab === "submissions"}
          type="button"
          onClick={() => setActiveTab("submissions")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === "submissions"
              ? "bg-indigo-800 text-white"
              : "text-zinc-700 hover:bg-stone-100"
          }`}
        >
          <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
          Confessions ({submissions.length})
        </button>

        <button
          role="tab"
          aria-selected={activeTab === "events"}
          type="button"
          onClick={() => setActiveTab("events")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === "events"
              ? "bg-indigo-800 text-white"
              : "text-zinc-700 hover:bg-stone-100"
          }`}
        >
          <Calendar className="h-4 w-4" aria-hidden="true" />
          College Events ({events.length})
        </button>

        <button
          role="tab"
          aria-selected={activeTab === "storage"}
          type="button"
          onClick={() => setActiveTab("storage")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === "storage"
              ? "bg-indigo-800 text-white"
              : "text-zinc-700 hover:bg-stone-100"
          }`}
        >
          <Database className="h-4 w-4" aria-hidden="true" />
          Storage &amp; Retention ({stats.usagePercent}%)
        </button>

        <button
          role="tab"
          aria-selected={activeTab === "integrations"}
          type="button"
          onClick={() => setActiveTab("integrations")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
            activeTab === "integrations"
              ? "bg-indigo-800 text-white"
              : "text-zinc-700 hover:bg-stone-100"
          }`}
        >
          <Cloud className="h-4 w-4" aria-hidden="true" />
          Free Tiers &amp; Integrations
        </button>
      </div>

      {/* Active Panel */}
      {activeTab === "submissions" && (
        <AdminSubmissionsTab
          submissions={submissions}
          socialPlatforms={platforms}
          maxConfessionLength={settings.maxConfessionLength}
          onRefresh={refreshAll}
        />
      )}

      {activeTab === "events" && (
        <AdminEventsTab
          events={events}
          maxImageSizeKb={settings.maxImageSizeKb}
          isImageStorageFull={stats.isImageStorageFull}
          onRefresh={refreshAll}
        />
      )}

      {activeTab === "storage" && (
        <AdminStorageTab
          stats={stats}
          settings={settings}
          deletionLogs={deletionLogs}
          onRefresh={refreshAll}
        />
      )}

      {activeTab === "integrations" && (
        <section className="space-y-5 rounded-2xl border border-[#E6DFD3] bg-white p-6 shadow-xs">
          <div>
            <h2 className="font-editorial text-xl font-bold text-zinc-900">
              Free-Tier Services &amp; Integration Status
            </h2>
            <p className="mt-1 text-xs text-zinc-600">
              All integrations use free and open-source protocols or free tiers.
              Where free automatic posting is unavailable (e.g., X/Twitter or
              Instagram), use the Copy button in the Confessions tab.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-stone-200 bg-[#FAF7F2] p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900">
                  Database &amp; Poster Storage
                </h3>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                  Active
                </span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-700">
                Current mode:{" "}
                <strong>
                  {dbMode === "turso-remote"
                    ? "Turso LibSQL Remote (Free Tier)"
                    : "Local SQLite File (100% Free)"}
                </strong>
              </p>
              <p className="mt-1 text-xs text-zinc-600">
                Turso Free Tier offers generous storage &amp; row reads with no
                credit card required; configurable caps keep text and posters
                safely within free quotas.
              </p>
            </div>

            <div className="rounded-xl border border-stone-200 bg-[#FAF7F2] p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-zinc-900">
                  Optional Google Sign-In
                </h3>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    googleConfigured
                      ? "bg-emerald-100 text-emerald-900"
                      : "bg-stone-200 text-zinc-700"
                  }`}
                >
                  {googleConfigured ? "Configured" : "Not Configured"}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-zinc-600">
                Uses free Google Identity OAuth 2.0 (PKCE) with{" "}
                <code>openid email profile</code> scopes only. Unverified test
                mode allows up to 100 test users; publishing OAuth consent
                screen removes that cap for free.
              </p>
            </div>

            {platforms.map((p) => (
              <div
                key={p.id}
                className="rounded-xl border border-stone-200 bg-[#FAF7F2] p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-zinc-900">{p.name}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      p.configured
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-stone-200 text-zinc-700"
                    }`}
                  >
                    {p.configured ? "Configured" : "Copy Fallback"}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-zinc-600">
                  {p.freeTierSummary}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
