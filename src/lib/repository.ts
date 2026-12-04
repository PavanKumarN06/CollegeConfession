import crypto from "node:crypto";
import type { Row } from "@libsql/client";
import { ensureDbReady } from "./db";
import type {
  AdminEvent,
  AdminSubmission,
  DeletionLogEntry,
  EventLocationType,
  PublicConfession,
  PublicEvent,
  StorageSettings,
  StorageStats,
  SubmissionAuthProvider,
  SubmissionStatus,
} from "./types";
import type { EventInput, SubmissionInput } from "./validation";

function parsePositiveInt(raw: unknown, fallback: number): number {
  const num = Number.parseInt(String(raw ?? ""), 10);
  return Number.isFinite(num) && num > 0 ? num : fallback;
}

function getTodayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

function mapAdminSubmission(row: Row): AdminSubmission {
  let socialPlatforms: string[] = [];
  try {
    const parsed = JSON.parse(String(row.social_platforms ?? "[]"));
    if (Array.isArray(parsed)) {
      socialPlatforms = parsed.map(String);
    }
  } catch {
    socialPlatforms = [];
  }

  return {
    id: String(row.id),
    submitterName: String(row.submitter_name),
    submitterContact: String(row.submitter_contact),
    authProvider:
      String(row.auth_provider ?? "form") === "google" ? "google" : "form",
    confessionText: String(row.confession_text),
    isEdited: Number(row.is_edited) === 1,
    status: String(row.status) as SubmissionStatus,
    adminNotes: String(row.admin_notes ?? ""),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    approvedAt: row.approved_at ? String(row.approved_at) : null,
    publishedAt: row.published_at ? String(row.published_at) : null,
    expiresAt: String(row.expires_at),
    socialSharedAt: row.social_shared_at ? String(row.social_shared_at) : null,
    socialPlatforms,
  };
}

function resolvePosterUrl(row: Row): string | null {
  const posterBytes = Number(row.poster_bytes ?? 0);
  if (posterBytes > 0) {
    const updatedTag = encodeURIComponent(String(row.updated_at ?? ""));
    return `/api/events/${encodeURIComponent(String(row.id))}/poster?v=${updatedTag}`;
  }
  const external = row.poster_external_url
    ? String(row.poster_external_url)
    : null;
  return external || null;
}

function mapPublicEvent(row: Row): PublicEvent {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    eventDate: String(row.event_date),
    startTime: String(row.start_time),
    endTime: String(row.end_time),
    locationType: String(row.location_type) as EventLocationType,
    venueOrLink: String(row.venue_or_link),
    registrationInfo: String(row.registration_info ?? ""),
    registrationUrl: row.registration_url ? String(row.registration_url) : null,
    organizerContact: row.organizer_contact
      ? String(row.organizer_contact)
      : null,
    posterUrl: resolvePosterUrl(row),
    publishedAt: row.published_at
      ? String(row.published_at)
      : String(row.created_at),
  };
}

function mapAdminEvent(row: Row): AdminEvent {
  return {
    ...mapPublicEvent(row),
    isPublished: Number(row.is_published) === 1,
    hasUploadedPoster: Number(row.poster_bytes ?? 0) > 0,
    posterExternalUrl: row.poster_external_url
      ? String(row.poster_external_url)
      : null,
    posterBytes: Number(row.poster_bytes ?? 0),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export async function getStorageSettings(): Promise<StorageSettings> {
  const db = await ensureDbReady();
  const res = await db.execute("SELECT key, value FROM settings");
  const map = new Map<string, string>();
  for (const row of res.rows) {
    map.set(String(row.key), String(row.value));
  }

  return {
    maxSubmissions: parsePositiveInt(map.get("max_submissions"), 200),
    maxConfessionLength: parsePositiveInt(
      map.get("max_confession_length"),
      1000
    ),
    retentionDays: parsePositiveInt(map.get("retention_days"), 30),
    maxImageSizeKb: parsePositiveInt(map.get("max_image_size_kb"), 500),
    maxTotalImageStorageMb: parsePositiveInt(
      map.get("max_total_image_storage_mb"),
      10
    ),
  };
}

export async function updateStorageSettings(
  next: StorageSettings
): Promise<StorageSettings> {
  const db = await ensureDbReady();
  const now = new Date().toISOString();
  const entries: Array<[string, string]> = [
    ["max_submissions", String(next.maxSubmissions)],
    ["max_confession_length", String(next.maxConfessionLength)],
    ["retention_days", String(next.retentionDays)],
    ["max_image_size_kb", String(next.maxImageSizeKb)],
    ["max_total_image_storage_mb", String(next.maxTotalImageStorageMb)],
  ];

  for (const [key, value] of entries) {
    await db.execute({
      sql: `
        INSERT INTO settings (key, value, updated_at)
        VALUES (?, ?, ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
      `,
      args: [key, value, now],
    });
  }

  return getStorageSettings();
}

export async function getStorageStats(): Promise<StorageStats> {
  const db = await ensureDbReady();
  const settings = await getStorageSettings();
  const now = new Date().toISOString();

  const [subSummary, expiredRes, eventSummary] = await Promise.all([
    db.execute(`
      SELECT
        status,
        COUNT(*) AS cnt,
        COALESCE(SUM(LENGTH(submitter_name) + LENGTH(submitter_contact) + LENGTH(confession_text) + LENGTH(admin_notes)), 0) AS bytes
      FROM submissions
      GROUP BY status
    `),
    db.execute({
      sql: `SELECT COUNT(*) AS cnt FROM submissions WHERE expires_at <= ?`,
      args: [now],
    }),
    db.execute(`
      SELECT
        COUNT(*) AS total_events,
        COALESCE(SUM(CASE WHEN is_published = 1 THEN 1 ELSE 0 END), 0) AS published_events,
        COALESCE(SUM(CASE WHEN poster_bytes > 0 THEN 1 ELSE 0 END), 0) AS posters_count,
        COALESCE(SUM(poster_bytes), 0) AS total_image_bytes
      FROM events
    `),
  ]);

  const countsByStatus = {
    pending: 0,
    approved: 0,
    published: 0,
    rejected: 0,
  };
  let totalSubmissions = 0;
  let estimatedSubmissionBytes = 0;

  for (const row of subSummary.rows) {
    const status = String(row.status) as SubmissionStatus;
    const cnt = Number(row.cnt ?? 0);
    const bytes = Number(row.bytes ?? 0);
    totalSubmissions += cnt;
    estimatedSubmissionBytes += bytes;
    if (status in countsByStatus) {
      countsByStatus[status] = cnt;
    }
  }

  const expiredCount = Number(expiredRes.rows[0]?.cnt ?? 0);
  const eventRow = eventSummary.rows[0];
  const totalEvents = Number(eventRow?.total_events ?? 0);
  const publishedEvents = Number(eventRow?.published_events ?? 0);
  const postersCount = Number(eventRow?.posters_count ?? 0);
  const totalImageBytes = Number(eventRow?.total_image_bytes ?? 0);
  const maxTotalImageBytes = settings.maxTotalImageStorageMb * 1024 * 1024;

  const usagePercent = Math.min(
    100,
    Math.round((totalSubmissions / Math.max(1, settings.maxSubmissions)) * 100)
  );
  const imageUsagePercent = Math.min(
    100,
    Math.round((totalImageBytes / Math.max(1, maxTotalImageBytes)) * 100)
  );

  return {
    totalSubmissions,
    maxSubmissions: settings.maxSubmissions,
    maxConfessionLength: settings.maxConfessionLength,
    retentionDays: settings.retentionDays,
    maxImageSizeKb: settings.maxImageSizeKb,
    maxTotalImageStorageMb: settings.maxTotalImageStorageMb,
    isFull: totalSubmissions >= settings.maxSubmissions,
    usagePercent,
    estimatedSubmissionBytes,
    totalEvents,
    publishedEvents,
    postersCount,
    totalImageBytes,
    maxTotalImageBytes,
    imageUsagePercent,
    isImageStorageFull: totalImageBytes >= maxTotalImageBytes,
    countsByStatus,
    expiredCount,
  };
}

export async function listPublicConfessions(
  limit = 50,
  offset = 0
): Promise<{ confessions: PublicConfession[]; total: number }> {
  const db = await ensureDbReady();
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const safeOffset = Math.max(0, offset);

  const [rowsRes, countRes] = await Promise.all([
    db.execute({
      sql: `
        SELECT id, confession_text, published_at, is_edited
        FROM submissions
        WHERE status = 'published' AND published_at IS NOT NULL
        ORDER BY published_at DESC
        LIMIT ? OFFSET ?
      `,
      args: [safeLimit, safeOffset],
    }),
    db.execute(`
      SELECT COUNT(*) AS cnt
      FROM submissions
      WHERE status = 'published' AND published_at IS NOT NULL
    `),
  ]);

  return {
    confessions: rowsRes.rows.map((row) => ({
      id: String(row.id),
      confessionText: String(row.confession_text),
      publishedAt: String(row.published_at),
      isEdited: Number(row.is_edited) === 1,
    })),
    total: Number(countRes.rows[0]?.cnt ?? 0),
  };
}

export async function createSubmission(
  input: SubmissionInput,
  authProvider: SubmissionAuthProvider = "form"
): Promise<
  | { ok: true; id: string; expiresAt: string; retentionDays: number }
  | { ok: false; code: "STORAGE_FULL"; maxSubmissions: number }
> {
  const db = await ensureDbReady();
  const settings = await getStorageSettings();

  const countRes = await db.execute(
    `SELECT COUNT(*) AS cnt FROM submissions`
  );
  const total = Number(countRes.rows[0]?.cnt ?? 0);
  if (total >= settings.maxSubmissions) {
    return {
      ok: false,
      code: "STORAGE_FULL",
      maxSubmissions: settings.maxSubmissions,
    };
  }

  const nowDate = new Date();
  const now = nowDate.toISOString();
  const expiresDate = new Date(
    nowDate.getTime() + settings.retentionDays * 24 * 60 * 60 * 1000
  );
  const expiresAt = expiresDate.toISOString();
  const id = crypto.randomUUID();

  await db.execute({
    sql: `
      INSERT INTO submissions (
        id, submitter_name, submitter_contact, auth_provider,
        confession_text, is_edited, status, admin_notes,
        created_at, updated_at, expires_at, social_platforms
      )
      VALUES (?, ?, ?, ?, ?, 0, 'pending', '', ?, ?, ?, '[]')
    `,
    args: [
      id,
      input.submitterName,
      input.submitterContact,
      authProvider,
      input.confessionText,
      now,
      now,
      expiresAt,
    ],
  });

  return { ok: true, id, expiresAt, retentionDays: settings.retentionDays };
}

export async function listAdminSubmissions(
  statusFilter: string = "all",
  searchQuery: string = ""
): Promise<AdminSubmission[]> {
  const db = await ensureDbReady();
  const conditions: string[] = [];
  const args: Array<string | number> = [];

  if (
    statusFilter === "pending" ||
    statusFilter === "approved" ||
    statusFilter === "published" ||
    statusFilter === "rejected"
  ) {
    conditions.push("status = ?");
    args.push(statusFilter);
  }

  const q = searchQuery.trim();
  if (q) {
    conditions.push(
      "(confession_text LIKE ? OR submitter_name LIKE ? OR submitter_contact LIKE ?)"
    );
    const like = `%${q}%`;
    args.push(like, like, like);
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const res = await db.execute({
    sql: `
      SELECT *
      FROM submissions
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT 300
    `,
    args,
  });

  return res.rows.map(mapAdminSubmission);
}

export async function getAdminSubmissionById(
  id: string
): Promise<AdminSubmission | null> {
  const db = await ensureDbReady();
  const res = await db.execute({
    sql: `SELECT * FROM submissions WHERE id = ?`,
    args: [id],
  });
  if (res.rows.length === 0) return null;
  return mapAdminSubmission(res.rows[0]);
}

export async function updateSubmissionByAdmin(
  id: string,
  patch: {
    status?: SubmissionStatus;
    confessionText?: string;
    adminNotes?: string;
  }
): Promise<AdminSubmission | null> {
  const db = await ensureDbReady();
  const existing = await getAdminSubmissionById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const nextText =
    typeof patch.confessionText === "string"
      ? patch.confessionText.trim()
      : existing.confessionText;
  const isEdited =
    existing.isEdited || nextText !== existing.confessionText ? 1 : 0;
  const nextStatus = patch.status ?? existing.status;
  const nextNotes =
    typeof patch.adminNotes === "string"
      ? patch.adminNotes.trim()
      : existing.adminNotes;

  let approvedAt = existing.approvedAt;
  let publishedAt = existing.publishedAt;

  if (nextStatus === "approved") {
    approvedAt = approvedAt ?? now;
    publishedAt = null;
  } else if (nextStatus === "published") {
    approvedAt = approvedAt ?? now;
    publishedAt = publishedAt ?? now;
  } else if (nextStatus === "rejected" || nextStatus === "pending") {
    publishedAt = null;
    if (nextStatus === "pending") {
      approvedAt = null;
    }
  }

  await db.execute({
    sql: `
      UPDATE submissions
      SET confession_text = ?,
          is_edited = ?,
          status = ?,
          admin_notes = ?,
          updated_at = ?,
          approved_at = ?,
          published_at = ?
      WHERE id = ?
    `,
    args: [
      nextText,
      isEdited,
      nextStatus,
      nextNotes,
      now,
      approvedAt,
      publishedAt,
      id,
    ],
  });

  return getAdminSubmissionById(id);
}

export async function recordSocialShare(
  id: string,
  platform: string
): Promise<AdminSubmission | null> {
  const db = await ensureDbReady();
  const existing = await getAdminSubmissionById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const set = new Set(existing.socialPlatforms);
  set.add(platform);

  await db.execute({
    sql: `
      UPDATE submissions
      SET social_shared_at = ?,
          social_platforms = ?,
          updated_at = ?
      WHERE id = ?
    `,
    args: [now, JSON.stringify(Array.from(set)), now, id],
  });

  return getAdminSubmissionById(id);
}

export async function deleteSubmissionByAdmin(
  id: string,
  reason = "Manual admin removal"
): Promise<boolean> {
  const db = await ensureDbReady();
  const existing = await getAdminSubmissionById(id);
  if (!existing) return false;

  await db.execute({
    sql: `DELETE FROM submissions WHERE id = ?`,
    args: [id],
  });

  await db.execute({
    sql: `
      INSERT INTO deletion_logs (id, action, deleted_count, reason, performed_by, created_at)
      VALUES (?, 'manual_delete', 1, ?, 'admin', ?)
    `,
    args: [crypto.randomUUID(), reason.slice(0, 240), new Date().toISOString()],
  });

  return true;
}

export async function purgeExpiredSubmissions(): Promise<number> {
  const db = await ensureDbReady();
  const now = new Date().toISOString();
  const countRes = await db.execute({
    sql: `SELECT COUNT(*) AS cnt FROM submissions WHERE expires_at <= ?`,
    args: [now],
  });
  const count = Number(countRes.rows[0]?.cnt ?? 0);
  if (count === 0) return 0;

  await db.execute({
    sql: `DELETE FROM submissions WHERE expires_at <= ?`,
    args: [now],
  });

  await db.execute({
    sql: `
      INSERT INTO deletion_logs (id, action, deleted_count, reason, performed_by, created_at)
      VALUES (?, 'retention_purge', ?, ?, 'retention_policy', ?)
    `,
    args: [
      crypto.randomUUID(),
      count,
      `Purged ${count} expired submission(s) past configured retention period`,
      now,
    ],
  });

  return count;
}

export async function bulkDeleteSubmissionsByStatus(
  status: SubmissionStatus,
  reason?: string
): Promise<number> {
  const db = await ensureDbReady();
  const countRes = await db.execute({
    sql: `SELECT COUNT(*) AS cnt FROM submissions WHERE status = ?`,
    args: [status],
  });
  const count = Number(countRes.rows[0]?.cnt ?? 0);
  if (count === 0) return 0;

  await db.execute({
    sql: `DELETE FROM submissions WHERE status = ?`,
    args: [status],
  });

  await db.execute({
    sql: `
      INSERT INTO deletion_logs (id, action, deleted_count, reason, performed_by, created_at)
      VALUES (?, 'bulk_delete', ?, ?, 'admin', ?)
    `,
    args: [
      crypto.randomUUID(),
      count,
      (reason || `Bulk deleted ${count} "${status}" submission(s)`).slice(
        0,
        240
      ),
      new Date().toISOString(),
    ],
  });

  return count;
}

export async function listDeletionLogs(
  limit = 40
): Promise<DeletionLogEntry[]> {
  const db = await ensureDbReady();
  const safeLimit = Math.min(Math.max(1, limit), 100);
  const res = await db.execute({
    sql: `
      SELECT id, action, deleted_count, reason, performed_by, created_at
      FROM deletion_logs
      ORDER BY created_at DESC, rowid DESC
      LIMIT ?
    `,
    args: [safeLimit],
  });

  return res.rows.map((row) => ({
    id: String(row.id),
    action: String(row.action) as DeletionLogEntry["action"],
    deletedCount: Number(row.deleted_count ?? 0),
    reason: String(row.reason),
    performedBy: String(row.performed_by) as DeletionLogEntry["performedBy"],
    createdAt: String(row.created_at),
  }));
}

export async function listPublicEvents(options?: {
  upcomingOnly?: boolean;
  limit?: number;
}): Promise<PublicEvent[]> {
  const db = await ensureDbReady();
  const upcomingOnly = Boolean(options?.upcomingOnly);
  const limit = Math.min(Math.max(1, options?.limit ?? 100), 200);
  const today = getTodayIsoDate();

  const sql = upcomingOnly
    ? `
      SELECT id, title, description, event_date, start_time, end_time,
             location_type, venue_or_link, registration_info, registration_url,
             organizer_contact, poster_external_url, poster_bytes,
             published_at, created_at, updated_at
      FROM events
      WHERE is_published = 1 AND event_date >= ?
      ORDER BY event_date ASC, start_time ASC
      LIMIT ?
    `
    : `
      SELECT id, title, description, event_date, start_time, end_time,
             location_type, venue_or_link, registration_info, registration_url,
             organizer_contact, poster_external_url, poster_bytes,
             published_at, created_at, updated_at
      FROM events
      WHERE is_published = 1
      ORDER BY event_date ASC, start_time ASC
      LIMIT ?
    `;

  const res = await db.execute({
    sql,
    args: upcomingOnly ? [today, limit] : [limit],
  });

  return res.rows.map(mapPublicEvent);
}

export async function listAdminEvents(): Promise<AdminEvent[]> {
  const db = await ensureDbReady();
  const res = await db.execute(`
    SELECT id, title, description, event_date, start_time, end_time,
           location_type, venue_or_link, registration_info, registration_url,
           organizer_contact, poster_external_url, poster_bytes,
           is_published, published_at, created_at, updated_at
    FROM events
    ORDER BY event_date DESC, start_time DESC
    LIMIT 200
  `);
  return res.rows.map(mapAdminEvent);
}

export async function getAdminEventById(
  id: string
): Promise<AdminEvent | null> {
  const db = await ensureDbReady();
  const res = await db.execute({
    sql: `
      SELECT id, title, description, event_date, start_time, end_time,
             location_type, venue_or_link, registration_info, registration_url,
             organizer_contact, poster_external_url, poster_bytes,
             is_published, published_at, created_at, updated_at
      FROM events
      WHERE id = ?
    `,
    args: [id],
  });
  if (res.rows.length === 0) return null;
  return mapAdminEvent(res.rows[0]);
}

export async function createEventByAdmin(
  input: EventInput,
  poster?: { mime: string; data: Uint8Array } | null
): Promise<
  | { ok: true; event: AdminEvent }
  | { ok: false; error: string; status: number }
> {
  const db = await ensureDbReady();
  const settings = await getStorageSettings();

  if (poster) {
    const maxBytes = settings.maxImageSizeKb * 1024;
    if (poster.data.byteLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: `Event poster exceeds the configured limit of ${settings.maxImageSizeKb} KB.`,
      };
    }

    const totalRes = await db.execute(
      `SELECT COALESCE(SUM(poster_bytes), 0) AS total FROM events`
    );
    const currentTotal = Number(totalRes.rows[0]?.total ?? 0);
    const maxTotalBytes = settings.maxTotalImageStorageMb * 1024 * 1024;
    if (currentTotal + poster.data.byteLength > maxTotalBytes) {
      return {
        ok: false,
        status: 409,
        error: `Image storage cap (${settings.maxTotalImageStorageMb} MB) reached. Remove older posters or increase the limit in Storage Settings.`,
      };
    }
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const publishedAt = input.isPublished ? now : null;

  await db.execute({
    sql: `
      INSERT INTO events (
        id, title, description, event_date, start_time, end_time,
        location_type, venue_or_link, registration_info, registration_url,
        organizer_contact, poster_external_url, poster_mime, poster_data,
        poster_bytes, is_published, published_at, created_at, updated_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      id,
      input.title,
      input.description,
      input.eventDate,
      input.startTime,
      input.endTime,
      input.locationType,
      input.venueOrLink,
      input.registrationInfo,
      input.registrationUrl,
      input.organizerContact,
      poster ? null : input.posterExternalUrl,
      poster ? poster.mime : null,
      poster ? Buffer.from(poster.data) : null,
      poster ? poster.data.byteLength : 0,
      input.isPublished ? 1 : 0,
      publishedAt,
      now,
      now,
    ],
  });

  const created = await getAdminEventById(id);
  if (!created) {
    return { ok: false, status: 500, error: "Failed to load created event." };
  }
  return { ok: true, event: created };
}

export async function updateEventByAdmin(
  id: string,
  input: EventInput,
  posterAction?: {
    newPoster?: { mime: string; data: Uint8Array } | null;
    removePoster?: boolean;
  }
): Promise<
  | { ok: true; event: AdminEvent }
  | { ok: false; error: string; status: number }
> {
  const db = await ensureDbReady();
  const existing = await getAdminEventById(id);
  if (!existing) {
    return { ok: false, status: 404, error: "Event not found." };
  }

  const settings = await getStorageSettings();
  const now = new Date().toISOString();
  const publishedAt = input.isPublished
    ? existing.isPublished
      ? existing.publishedAt
      : now
    : null;

  let updatePosterSql = "";
  const posterArgs: Array<string | number | Buffer | null> = [];

  if (posterAction?.newPoster) {
    const poster = posterAction.newPoster;
    const maxBytes = settings.maxImageSizeKb * 1024;
    if (poster.data.byteLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: `Event poster exceeds the configured limit of ${settings.maxImageSizeKb} KB.`,
      };
    }

    const totalRes = await db.execute({
      sql: `SELECT COALESCE(SUM(poster_bytes), 0) AS total FROM events WHERE id != ?`,
      args: [id],
    });
    const otherBytes = Number(totalRes.rows[0]?.total ?? 0);
    const maxTotalBytes = settings.maxTotalImageStorageMb * 1024 * 1024;
    if (otherBytes + poster.data.byteLength > maxTotalBytes) {
      return {
        ok: false,
        status: 409,
        error: `Image storage cap (${settings.maxTotalImageStorageMb} MB) reached.`,
      };
    }

    updatePosterSql =
      ", poster_external_url = NULL, poster_mime = ?, poster_data = ?, poster_bytes = ?";
    posterArgs.push(
      poster.mime,
      Buffer.from(poster.data),
      poster.data.byteLength
    );
  } else if (posterAction?.removePoster) {
    updatePosterSql =
      ", poster_external_url = ?, poster_mime = NULL, poster_data = NULL, poster_bytes = 0";
    posterArgs.push(input.posterExternalUrl);
  } else if (!existing.hasUploadedPoster) {
    updatePosterSql = ", poster_external_url = ?";
    posterArgs.push(input.posterExternalUrl);
  }

  await db.execute({
    sql: `
      UPDATE events
      SET title = ?,
          description = ?,
          event_date = ?,
          start_time = ?,
          end_time = ?,
          location_type = ?,
          venue_or_link = ?,
          registration_info = ?,
          registration_url = ?,
          organizer_contact = ?,
          is_published = ?,
          published_at = ?,
          updated_at = ?
          ${updatePosterSql}
      WHERE id = ?
    `,
    args: [
      input.title,
      input.description,
      input.eventDate,
      input.startTime,
      input.endTime,
      input.locationType,
      input.venueOrLink,
      input.registrationInfo,
      input.registrationUrl,
      input.organizerContact,
      input.isPublished ? 1 : 0,
      publishedAt,
      now,
      ...posterArgs,
      id,
    ],
  });

  const updated = await getAdminEventById(id);
  if (!updated) {
    return { ok: false, status: 500, error: "Failed to reload event." };
  }
  return { ok: true, event: updated };
}

export async function deleteEventByAdmin(id: string): Promise<boolean> {
  const db = await ensureDbReady();
  const existing = await getAdminEventById(id);
  if (!existing) return false;

  await db.execute({
    sql: `DELETE FROM events WHERE id = ?`,
    args: [id],
  });

  await db.execute({
    sql: `
      INSERT INTO deletion_logs (id, action, deleted_count, reason, performed_by, created_at)
      VALUES (?, 'manual_delete', 1, ?, 'admin', ?)
    `,
    args: [
      crypto.randomUUID(),
      `Deleted college event: ${existing.title}`.slice(0, 240),
      new Date().toISOString(),
    ],
  });

  return true;
}

export async function getEventPosterBinary(
  id: string,
  includeUnpublished: boolean
): Promise<{ mime: string; data: Uint8Array } | null> {
  const db = await ensureDbReady();
  const sql = includeUnpublished
    ? `SELECT poster_mime, poster_data, poster_bytes FROM events WHERE id = ?`
    : `SELECT poster_mime, poster_data, poster_bytes FROM events WHERE id = ? AND is_published = 1`;

  const res = await db.execute({ sql, args: [id] });
  if (res.rows.length === 0) return null;

  const row = res.rows[0];
  const bytes = Number(row.poster_bytes ?? 0);
  if (bytes <= 0 || !row.poster_mime || !row.poster_data) return null;

  let data: Uint8Array;
  const raw = row.poster_data;
  if (raw instanceof Uint8Array) {
    data = raw;
  } else if (raw instanceof ArrayBuffer) {
    data = new Uint8Array(raw);
  } else {
    data = new Uint8Array(Buffer.from(String(raw), "binary"));
  }

  return {
    mime: String(row.poster_mime),
    data,
  };
}
