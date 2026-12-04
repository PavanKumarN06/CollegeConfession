import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createSessionToken, verifyAdminCredentials, verifySessionToken } from "../auth";
import { ensureDbReady, resetDbForTesting } from "../db";
import {
  createGoogleOAuthTransaction,
  createVisitorSessionToken,
  verifyGoogleOAuthTransaction,
  verifyVisitorSessionToken,
} from "../google-oauth";
import {
  createEventByAdmin,
  createSubmission,
  deleteSubmissionByAdmin,
  getEventPosterBinary,
  getStorageStats,
  listDeletionLogs,
  listPublicConfessions,
  listPublicEvents,
  purgeExpiredSubmissions,
  updateStorageSettings,
  updateSubmissionByAdmin,
} from "../repository";
import { formatConfessionForSocial } from "../social";
import {
  detectImageMimeFromBytes,
  validateEventInput,
  validateSubmissionInput,
} from "../validation";

beforeEach(async () => {
  resetDbForTesting();
  process.env.DATABASE_URL = ":memory:";
  process.env.ADMIN_USERNAME = "moderator";
  process.env.ADMIN_PASSWORD = "StrongTestPassword!123";
  process.env.SESSION_SECRET = "0123456789abcdef0123456789abcdef";
  await ensureDbReady();
});

afterEach(() => {
  resetDbForTesting();
});

describe("Confessions moderation, privacy, and storage limits", () => {
  it("hides pending confessions and never exposes submitter details publicly", async () => {
    const created = await createSubmission({
      submitterName: "Secret Student",
      submitterContact: "secret.student@college.edu",
      confessionText: "I accidentally waved back at someone waving behind me.",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // Pending confession must not be public yet
    const beforePublish = await listPublicConfessions(20, 0);
    expect(beforePublish.total).toBe(0);

    // Admin approves & publishes
    const updated = await updateSubmissionByAdmin(created.id, {
      status: "published",
      adminNotes: "Checked OK",
    });
    expect(updated?.status).toBe("published");

    const afterPublish = await listPublicConfessions(20, 0);
    expect(afterPublish.total).toBe(1);
    const pub = afterPublish.confessions[0] as unknown as Record<string, unknown>;
    expect(pub.confessionText).toContain("waved back");
    expect(pub.submitterName).toBeUndefined();
    expect(pub.submitterContact).toBeUndefined();
    expect(pub.adminNotes).toBeUndefined();
  });

  it("pauses new submissions when storage limit is reached", async () => {
    await updateStorageSettings({
      maxSubmissions: 1,
      maxConfessionLength: 1000,
      retentionDays: 30,
      maxImageSizeKb: 500,
      maxTotalImageStorageMb: 10,
    });

    const first = await createSubmission({
      submitterName: "Student One",
      submitterContact: "one@college.edu",
      confessionText: "First confession filling the storage slot.",
    });
    expect(first.ok).toBe(true);

    const second = await createSubmission({
      submitterName: "Student Two",
      submitterContact: "two@college.edu",
      confessionText: "Second confession should pause due to storage limit.",
    });
    expect(second.ok).toBe(false);
    if (!second.ok) {
      expect(second.code).toBe("STORAGE_FULL");
    }

    const stats = await getStorageStats();
    expect(stats.isFull).toBe(true);
  });

  it("logs manual deletions and retention purges transparently", async () => {
    const sub = await createSubmission({
      submitterName: "Alex",
      submitterContact: "alex@college.edu",
      confessionText: "Testing non-silent deletion audit logging.",
    });
    expect(sub.ok).toBe(true);
    if (!sub.ok) return;

    const deleted = await deleteSubmissionByAdmin(sub.id, "Test cleanup");
    expect(deleted).toBe(true);

    const expiredSub = await createSubmission({
      submitterName: "Old Student",
      submitterContact: "old@college.edu",
      confessionText: "Expired confession awaiting retention purge.",
    });
    expect(expiredSub.ok).toBe(true);
    if (!expiredSub.ok) return;

    // Backdate expiration in DB to simulate elapsed retention period
    const db = await ensureDbReady();
    await db.execute({
      sql: `UPDATE submissions SET expires_at = ? WHERE id = ?`,
      args: ["2020-01-01T00:00:00.000Z", expiredSub.id],
    });

    const purged = await purgeExpiredSubmissions();
    expect(purged).toBe(1);

    const logs = await listDeletionLogs(10);
    expect(logs.length).toBe(2);
    expect(logs[0].action).toBe("retention_purge");
    expect(logs[1].action).toBe("manual_delete");
  });
});

describe("College events and image storage limits", () => {
  it("validates event URLs, enforces poster size limits, and hides admin identity", async () => {
    const badUrl = validateEventInput({
      title: "Bad Link Event",
      description: "Testing XSS URL protection on registration link.",
      eventDate: "2026-12-20",
      startTime: "10:00",
      endTime: "12:00",
      locationType: "online",
      venueOrLink: "Zoom Room 1",
      registrationUrl: "javascript:alert(1)",
      isPublished: true,
    });
    expect(badUrl.ok).toBe(false);

    const valid = validateEventInput({
      title: "Campus Winter Hackathon",
      description: "24-hour student coding marathon with open-source demos.",
      eventDate: "2026-12-22",
      startTime: "09:00",
      endTime: "18:00",
      locationType: "in_person",
      venueOrLink: "Main Engineering Auditorium",
      registrationInfo: "Free for all students",
      registrationUrl: "https://example.edu/hackathon",
      organizerContact: "CS Club (csclub@college.edu)",
      isPublished: true,
    });
    expect(valid.ok).toBe(true);
    if (!valid.ok) return;

    // PNG header + 20 bytes
    const tinyPng = new Uint8Array([
      0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48,
      0x44, 0x52,
    ]);
    expect(detectImageMimeFromBytes(tinyPng)).toBe("image/png");

    const created = await createEventByAdmin(valid.data, {
      mime: "image/png",
      data: tinyPng,
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    const poster = await getEventPosterBinary(created.event.id, false);
    expect(poster?.mime).toBe("image/png");

    const publicEvents = await listPublicEvents({ upcomingOnly: true });
    expect(publicEvents.length).toBe(1);
    const ev = publicEvents[0] as unknown as Record<string, unknown>;
    expect(ev.organizerContact).toBe("CS Club (csclub@college.edu)");
    expect(ev.adminName).toBeUndefined();
    expect(ev.createdBy).toBeUndefined();

    // Enforce image size limit
    await updateStorageSettings({
      maxSubmissions: 200,
      maxConfessionLength: 1000,
      retentionDays: 30,
      maxImageSizeKb: 50,
      maxTotalImageStorageMb: 10,
    });

    const oversized = new Uint8Array(60 * 1024);
    oversized.set(tinyPng, 0);
    const rejectedEvent = await createEventByAdmin(valid.data, {
      mime: "image/png",
      data: oversized,
    });
    expect(rejectedEvent.ok).toBe(false);
    if (!rejectedEvent.ok) {
      expect(rejectedEvent.status).toBe(413);
    }
  });
});

describe("Auth, Google OAuth PKCE, validation, and social formatting", () => {
  it("verifies admin credentials and session tokens securely", () => {
    expect(
      verifyAdminCredentials("moderator", "StrongTestPassword!123").ok
    ).toBe(true);
    expect(verifyAdminCredentials("moderator", "wrong").ok).toBe(false);

    const token = createSessionToken("moderator");
    const verified = verifySessionToken(token);
    expect(verified?.username).toBe("moderator");
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });

  it("verifies Google OAuth PKCE transaction and visitor session tokens", () => {
    const tx = createGoogleOAuthTransaction();
    const okCheck = verifyGoogleOAuthTransaction(tx.signedCookieValue, tx.state);
    expect(okCheck.ok).toBe(true);
    const badCheck = verifyGoogleOAuthTransaction(
      tx.signedCookieValue,
      "wrong-state"
    );
    expect(badCheck.ok).toBe(false);

    const visitorToken = createVisitorSessionToken({
      name: "Sam Student",
      email: "sam@college.edu",
    });
    const decoded = verifyVisitorSessionToken(visitorToken);
    expect(decoded).toEqual({ name: "Sam Student", email: "sam@college.edu" });
  });

  it("validates confession input length and formats social text safely", () => {
    const shortRes = validateSubmissionInput(
      {
        submitterName: "Sam",
        submitterContact: "sam@college.edu",
        confessionText: "Too short",
      },
      500
    );
    expect(shortRes.ok).toBe(false);

    const formatted = formatConfessionForSocial("A".repeat(320), 300);
    expect(formatted.length).toBeLessThanOrEqual(300);
    expect(formatted.endsWith("…")).toBe(true);
  });
});
