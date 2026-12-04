import type { Metadata } from "next";
import { getAdminSession, getAuthConfig } from "@/lib/auth";
import { getGoogleOAuthConfig } from "@/lib/google-oauth";
import {
  getStorageSettings,
  getStorageStats,
  listAdminEvents,
  listAdminSubmissions,
  listDeletionLogs,
} from "@/lib/repository";
import { getSocialPlatformsStatus } from "@/lib/social";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description:
    "Private admin moderation console for College Confessions and Events.",
};

export default async function AdminPage() {
  const authCfg = getAuthConfig();
  const session = await getAdminSession();

  if (!session) {
    return <AdminLoginForm authConfigured={authCfg.configured} />;
  }

  const [submissions, events, stats, settings, deletionLogs] =
    await Promise.all([
      listAdminSubmissions("all", ""),
      listAdminEvents(),
      getStorageStats(),
      getStorageSettings(),
      listDeletionLogs(40),
    ]);

  const googleCfg = getGoogleOAuthConfig();
  const dbUrl =
    process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim();
  const dbMode = dbUrl?.startsWith("libsql://")
    ? "turso-remote"
    : "local-sqlite";

  return (
    <AdminDashboardClient
      adminUsername={session.username}
      initialSubmissions={submissions}
      initialEvents={events}
      initialStats={stats}
      initialSettings={settings}
      initialDeletionLogs={deletionLogs}
      socialPlatforms={getSocialPlatformsStatus()}
      googleConfigured={googleCfg.configured}
      dbMode={dbMode}
    />
  );
}
