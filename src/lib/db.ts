import { createClient, type Client } from "@libsql/client";
import fs from "node:fs";
import path from "node:path";

let clientInstance: Client | null = null;
let initPromise: Promise<void> | null = null;

function resolveDatabaseUrl(): string {
  const configured =
    process.env.DATABASE_URL?.trim() || process.env.TURSO_DATABASE_URL?.trim();
  if (configured) {
    if (configured.startsWith("file:")) {
      const filePath = configured.slice("file:".length);
      if (filePath && filePath !== ":memory:") {
        const dir = path.dirname(path.resolve(process.cwd(), filePath));
        fs.mkdirSync(dir, { recursive: true });
      }
    }
    return configured;
  }

  const defaultDir = path.resolve(process.cwd(), "data");
  fs.mkdirSync(defaultDir, { recursive: true });
  return `file:${path.join(defaultDir, "confessions.db")}`;
}

export function getDbClient(): Client {
  if (!clientInstance) {
    const url = resolveDatabaseUrl();
    const authToken =
      process.env.DATABASE_AUTH_TOKEN?.trim() ||
      process.env.TURSO_AUTH_TOKEN?.trim() ||
      undefined;
    clientInstance = createClient({
      url,
      authToken,
    });
  }
  return clientInstance;
}

/**
 * Reset singleton client (primarily used in tests with isolated DB paths).
 */
export function resetDbForTesting(): void {
  if (clientInstance) {
    clientInstance.close();
  }
  clientInstance = null;
  initPromise = null;
}

function parseEnvPositiveInt(name: string, fallback: number): number {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

async function ensureColumnExists(
  db: Client,
  table: string,
  column: string,
  definition: string
): Promise<void> {
  const info = await db.execute(`PRAGMA table_info(${table})`);
  const exists = info.rows.some((row) => String(row.name) === column);
  if (!exists) {
    await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export async function ensureDbReady(): Promise<Client> {
  const db = getDbClient();
  if (!initPromise) {
    initPromise = (async () => {
      await db.execute(`
        CREATE TABLE IF NOT EXISTS submissions (
          id TEXT PRIMARY KEY,
          submitter_name TEXT NOT NULL,
          submitter_contact TEXT NOT NULL,
          auth_provider TEXT NOT NULL DEFAULT 'form',
          confession_text TEXT NOT NULL,
          is_edited INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'published', 'rejected')),
          admin_notes TEXT NOT NULL DEFAULT '',
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL,
          approved_at TEXT,
          published_at TEXT,
          expires_at TEXT NOT NULL,
          social_shared_at TEXT,
          social_platforms TEXT NOT NULL DEFAULT '[]'
        )
      `);

      await ensureColumnExists(
        db,
        "submissions",
        "auth_provider",
        "TEXT NOT NULL DEFAULT 'form'"
      );

      await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_submissions_status_published
        ON submissions (status, published_at DESC)
      `);

      await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_submissions_expires_at
        ON submissions (expires_at)
      `);

      await db.execute(`
        CREATE TABLE IF NOT EXISTS events (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          description TEXT NOT NULL,
          event_date TEXT NOT NULL,
          start_time TEXT NOT NULL,
          end_time TEXT NOT NULL,
          location_type TEXT NOT NULL DEFAULT 'in_person' CHECK (location_type IN ('in_person', 'online', 'hybrid')),
          venue_or_link TEXT NOT NULL,
          registration_info TEXT NOT NULL DEFAULT '',
          registration_url TEXT,
          organizer_contact TEXT,
          poster_external_url TEXT,
          poster_mime TEXT,
          poster_data BLOB,
          poster_bytes INTEGER NOT NULL DEFAULT 0,
          is_published INTEGER NOT NULL DEFAULT 0,
          published_at TEXT,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);

      await db.execute(`
        CREATE INDEX IF NOT EXISTS idx_events_published_date
        ON events (is_published, event_date ASC, start_time ASC)
      `);

      await db.execute(`
        CREATE TABLE IF NOT EXISTS settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at TEXT NOT NULL
        )
      `);

      await db.execute(`
        CREATE TABLE IF NOT EXISTS deletion_logs (
          id TEXT PRIMARY KEY,
          action TEXT NOT NULL CHECK (action IN ('manual_delete', 'retention_purge', 'bulk_delete')),
          deleted_count INTEGER NOT NULL,
          reason TEXT NOT NULL,
          performed_by TEXT NOT NULL CHECK (performed_by IN ('admin', 'retention_policy')),
          created_at TEXT NOT NULL
        )
      `);

      const now = new Date().toISOString();
      const defaults: Array<[string, string]> = [
        [
          "max_submissions",
          String(parseEnvPositiveInt("DEFAULT_MAX_SUBMISSIONS", 200)),
        ],
        [
          "max_confession_length",
          String(parseEnvPositiveInt("DEFAULT_MAX_CONFESSION_LENGTH", 1000)),
        ],
        [
          "retention_days",
          String(parseEnvPositiveInt("DEFAULT_RETENTION_DAYS", 30)),
        ],
        [
          "max_image_size_kb",
          String(parseEnvPositiveInt("DEFAULT_MAX_IMAGE_SIZE_KB", 500)),
        ],
        [
          "max_total_image_storage_mb",
          String(parseEnvPositiveInt("DEFAULT_MAX_TOTAL_IMAGE_STORAGE_MB", 10)),
        ],
      ];

      for (const [key, value] of defaults) {
        await db.execute({
          sql: `INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)`,
          args: [key, value, now],
        });
      }
    })();
  }

  await initPromise;
  return db;
}
