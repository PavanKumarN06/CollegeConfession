# College Confessions & Events Platform

A polished, responsive campus community web application for **anonymous-to-public, admin-moderated college confessions** and **college events**. Built 100% with free, open-source tools and free-tier-compatible services—zero paid APIs required.

> **Developed by Power Pavan**

---

## Key Features

- **Public Pages (No Sign-In Required):**
  - **Home (`/`):** "College Confessions" welcome overview, quick submission CTA, featured upcoming events, and recent approved confessions.
  - **Confessions (`/confessions`):** Confession submission form with required anonymity notice, optional Google Sign-In prefill, live character limit, retention disclosure, storage-full pause handling, and searchable public feed.
  - **Events (`/events`):** Public directory of college events with upcoming events highlighted first, format filters (`In-Person`, `Online`, `Hybrid`), optional posters, and optional club/department contacts (never displaying or requiring an admin's personal name).
  - **About (`/about`):** Explains the platform's purpose, step-by-step moderation workflow, clear **"not an emergency service"** warning, and full Privacy Notice.
- **Private Admin Dashboard (`/admin`):**
  - Protected by HMAC-SHA256 signed `HttpOnly` session cookies, timing-safe credential checks, and login rate limiting.
  - **Confessions Queue:** View confession text alongside private submitter details (`name`, `contact`, `method`), edit/redact text, approve, publish, reject, delete, or share approved text only.
  - **Social Sharing:** One-click **Copy Text** button (copies *only* the confession text—never submitter details) plus optional free auto-posting to **Bluesky**, **Mastodon**, and **Discord**.
  - **Events Manager:** Create, edit, publish/unpublish, and delete events with optional poster uploads or external image URLs.
  - **Storage & Retention Controls:** Monitor submission and image storage usage, configure limits (`maxSubmissions`, `maxConfessionLength`, `retentionDays`, `maxImageSizeKb`, `maxTotalImageStorageMb`), purge expired submissions, bulk delete rejected items, and inspect the **Deletion Audit Log** (records are never deleted silently).

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and set strong values for `ADMIN_USERNAME`, `ADMIN_PASSWORD`, and `SESSION_SECRET`:
   ```bash
   cp .env.example .env.local
   ```
   *(On Windows PowerShell: `Copy-Item .env.example .env.local`)*

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). The local SQLite database is created automatically at `./data/confessions.db`.

4. **Run tests and production build check:**
   ```bash
   npm test
   npm run build
   ```

---

## Free-Tier Services, Setup & Limits

All external services are optional. Out of the box, the app runs completely free on local SQLite with manual copy-to-clipboard social sharing.

### 1. Hosting (Free Tiers)

| Provider | Free Tier Highlights & Limits | Notes |
| --- | --- | --- |
| **Vercel (Hobby Plan)** | Free for personal/non-commercial projects; 100 GB bandwidth/month, serverless functions with execution time/memory caps. | Set `DATABASE_URL` to a remote Turso URL because Vercel serverless disks are ephemeral. |
| **Render (Free Web Service)** | Free instance spins down after 15 minutes of inactivity (cold start ~30–50s); 750 free instance hours/month. | Use Turso remote DB so data persists across restarts. |
| **Self-Hosted (Campus Server / VPS)** | Unlimited within your server hardware; supports local SQLite directly. | Best for persistent local SQLite without cold starts. |

### 2. Database (`@libsql/client`: SQLite / Turso)

- **Local Development / Self-Hosted:** Local SQLite file (`DATABASE_URL=file:./data/confessions.db`) — 100% free, unlimited local storage.
- **Turso Free Tier (Cloud LibSQL):**
  1. Sign up at [turso.tech](https://turso.tech) (no credit card required for the free Starter tier).
  2. Create a database (`turso db create college-confessions`) and token (`turso db tokens create college-confessions`).
  3. Set `DATABASE_URL=libsql://...` and `DATABASE_AUTH_TOKEN=...` in your host's environment variables.
  - **Free-Tier Limits (verify current quotas in Turso dashboard):** Typically includes up to 500 databases, 5–9 GB total storage, and 500M–1B row reads / 10M–25M row writes per month. The app's configurable `maxSubmissions` and `maxTotalImageStorageMb` caps keep your database safely inside free limits.

### 3. Event Poster / File Storage

- **Built-in Database Poster Storage (Free, Zero External Account Needed):**
  - Event posters (PNG, JPEG, WebP, GIF validated by file magic bytes) are stored directly in SQLite/Turso and served via `/api/events/[id]/poster`.
  - Protected by two admin-configurable limits in `/admin` → **Storage & Retention**:
    - `Max Image Size (KB)` (default `500 KB`, range `50–4096 KB`)
    - `Total Image Cap (MB)` (default `10 MB`, range `1–200 MB`)
- **External Image URL Alternative (Optional Free CDNs):**
  - Admins can also paste an `https://` poster URL from free-tier storage such as **Cloudflare R2** (10 GB/month free storage, zero egress fees) or **Cloudinary** (free tier credit-based media hosting).

### 4. Optional "Sign in with Google" (100% Free)

Visitors never have to sign in. To enable the optional **"Sign in with Google"** button (used strictly with `openid email profile` scopes to prefill name and email):

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a project (no billing account required for Google Sign-In).
2. Go to **Google Auth Platform / OAuth consent screen**:
   - Choose **External**, enter your app name ("College Confessions"), and request only non-sensitive scopes (`openid`, `email`, `profile`).
3. Create **Credentials → OAuth client ID → Web application**:
   - Authorized redirect URI (local): `http://localhost:3000/api/auth/google/callback`
   - Authorized redirect URI (production): `https://your-domain.com/api/auth/google/callback`
4. Set `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `APP_BASE_URL` in `.env.local` or your hosting provider.
- **Free-Tier Limits:** Google Identity OAuth 2.0 is free. While your OAuth consent screen is in **Testing** mode, up to **100 test users** can sign in; switching to **In Production** (no verification needed for basic `openid email profile` scopes) removes the 100-user cap.

### 5. Social Media Integrations (Free APIs + Copy Fallback)

Only the approved `confessionText` is ever sent—submitter names, emails, and Google profiles are **never** included.

| Platform | Cost / Setup | Free-Tier Limits & Notes |
| --- | --- | --- |
| **Manual Copy Button (All Platforms)** | Built-in, 100% free | Copies clean confession text to clipboard for **Instagram**, **X (Twitter)**, **WhatsApp**, or **LinkedIn**—recommended wherever free automated posting APIs are unavailable. |
| **Bluesky (AT Protocol)** | Free (`BLUESKY_HANDLE`, `BLUESKY_APP_PASSWORD`) | Create an App Password in Bluesky Settings. 300 chars/post; standard rate limits (~5,000 points/hour). |
| **Mastodon (Open Source)** | Free (`MASTODON_INSTANCE_URL`, `MASTODON_ACCESS_TOKEN`) | Create a Dev App with `write:statuses` scope in Preferences → Development. Typically 500 chars/post (instance-dependent). |
| **Discord Webhook** | Free (`DISCORD_WEBHOOK_URL`) | Create a Webhook in Discord Channel Settings → Integrations. Up to 2,000 chars/message; ~30 messages/minute per channel. |
| **X (Twitter) & Instagram** | Not auto-posted | X's free API tier is tightly restricted and Instagram Graph API requires Meta Business verification + Facebook Page linkage; use the **Copy Text** button instead. |

---

## Security & Privacy Summary

- Admin secrets (`ADMIN_USERNAME`, `ADMIN_PASSWORD`, `SESSION_SECRET`), Google OAuth secrets, and social tokens live exclusively on the server and are never exposed to client code.
- Public confession endpoints return only `id`, `confessionText`, `publishedAt`, and `isEdited`.
- Public event endpoints never include any admin identity fields.
- Security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) are enabled in `next.config.ts`.
- All deletions and retention purges are logged in `deletion_logs`.
