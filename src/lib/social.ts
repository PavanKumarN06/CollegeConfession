import type { SocialPlatformStatus } from "./types";

export type SocialPlatformId = "bluesky" | "mastodon" | "discord";

export function getSocialPlatformsStatus(): SocialPlatformStatus[] {
  const blueskyConfigured = Boolean(
    process.env.BLUESKY_HANDLE?.trim() &&
      process.env.BLUESKY_APP_PASSWORD?.trim()
  );
  const mastodonConfigured = Boolean(
    process.env.MASTODON_INSTANCE_URL?.trim() &&
      process.env.MASTODON_ACCESS_TOKEN?.trim()
  );
  const discordConfigured = Boolean(process.env.DISCORD_WEBHOOK_URL?.trim());

  return [
    {
      id: "bluesky",
      name: "Bluesky (AT Protocol)",
      configured: blueskyConfigured,
      maxChars: 300,
      freeTierSummary:
        "100% free open protocol API using an App Password. 300 characters per post.",
    },
    {
      id: "mastodon",
      name: "Mastodon",
      configured: mastodonConfigured,
      maxChars: 500,
      freeTierSummary:
        "100% free open-source ActivityPub REST API (500 chars default, instance-dependent).",
    },
    {
      id: "discord",
      name: "Discord Webhook",
      configured: discordConfigured,
      maxChars: 2000,
      freeTierSummary:
        "100% free channel webhook for campus Discord servers. Up to 2,000 chars.",
    },
  ];
}

/**
 * Formats ONLY the approved confession text for social sharing.
 * Never accepts or includes submitter name, email, Google profile, or metadata.
 */
export function formatConfessionForSocial(
  confessionText: string,
  maxChars: number
): string {
  const clean = confessionText.trim();
  if (clean.length <= maxChars) {
    return clean;
  }
  return `${clean.slice(0, Math.max(0, maxChars - 1)).trimEnd()}…`;
}

async function postToBluesky(confessionText: string): Promise<void> {
  const handle = process.env.BLUESKY_HANDLE?.trim();
  const appPassword = process.env.BLUESKY_APP_PASSWORD?.trim();
  const pdsUrl = (
    process.env.BLUESKY_PDS_URL?.trim() || "https://bsky.social"
  ).replace(/\/+$/, "");

  if (!handle || !appPassword) {
    throw new Error("Bluesky is not configured.");
  }

  const sessionRes = await fetch(
    `${pdsUrl}/xrpc/com.atproto.server.createSession`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifier: handle, password: appPassword }),
    }
  );

  if (!sessionRes.ok) {
    const errText = await sessionRes.text();
    throw new Error(`Bluesky sign-in failed (${sessionRes.status}): ${errText}`);
  }

  const session = (await sessionRes.json()) as {
    accessJwt: string;
    did: string;
  };

  const text = formatConfessionForSocial(confessionText, 300);

  const postRes = await fetch(`${pdsUrl}/xrpc/com.atproto.repo.createRecord`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.accessJwt}`,
    },
    body: JSON.stringify({
      repo: session.did,
      collection: "app.bsky.feed.post",
      record: {
        $type: "app.bsky.feed.post",
        text,
        createdAt: new Date().toISOString(),
      },
    }),
  });

  if (!postRes.ok) {
    const errText = await postRes.text();
    throw new Error(`Bluesky post failed (${postRes.status}): ${errText}`);
  }
}

async function postToMastodon(confessionText: string): Promise<void> {
  const instanceUrl = process.env.MASTODON_INSTANCE_URL?.trim()?.replace(
    /\/+$/,
    ""
  );
  const accessToken = process.env.MASTODON_ACCESS_TOKEN?.trim();

  if (!instanceUrl || !accessToken) {
    throw new Error("Mastodon is not configured.");
  }

  const statusText = formatConfessionForSocial(confessionText, 500);
  const res = await fetch(`${instanceUrl}/api/v1/statuses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      status: statusText,
      visibility: "public",
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Mastodon post failed (${res.status}): ${errText}`);
  }
}

async function postToDiscord(confessionText: string): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    throw new Error("Discord webhook is not configured.");
  }

  const content = formatConfessionForSocial(confessionText, 1950);
  const res = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: `> ${content.replace(/\n/g, "\n> ")}`,
      allowed_mentions: { parse: [] },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Discord webhook failed (${res.status}): ${errText}`);
  }
}

export async function publishConfessionToSocialPlatform(
  platform: SocialPlatformId,
  confessionText: string
): Promise<void> {
  if (platform === "bluesky") {
    await postToBluesky(confessionText);
    return;
  }
  if (platform === "mastodon") {
    await postToMastodon(confessionText);
    return;
  }
  if (platform === "discord") {
    await postToDiscord(confessionText);
    return;
  }
  throw new Error(`Unsupported platform: ${platform}`);
}
