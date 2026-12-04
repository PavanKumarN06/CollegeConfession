import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { GoogleVisitorSession } from "./types";

export const VISITOR_COOKIE_NAME = "cc_visitor_session";
export const OAUTH_STATE_COOKIE_NAME = "cc_google_oauth_tx";
const VISITOR_SESSION_TTL_SECONDS = 60 * 60 * 4; // 4 hours
const OAUTH_TX_TTL_SECONDS = 60 * 10; // 10 minutes

interface OAuthTxPayload {
  state: string;
  codeVerifier: string;
  exp: number;
}

interface VisitorTokenPayload {
  name: string;
  email: string;
  iat: number;
  exp: number;
}

export function getGoogleOAuthConfig(): {
  configured: boolean;
  clientId: string;
  clientSecret: string;
} {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
  return {
    configured: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
  };
}

function getSigningSecret(): string | null {
  const sessionSecret = process.env.SESSION_SECRET?.trim();
  if (sessionSecret && sessionSecret.length >= 16) {
    return sessionSecret;
  }
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();
  if (googleSecret && googleSecret.length >= 16) {
    return googleSecret;
  }
  return null;
}

function sign(payloadB64: string, secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(payloadB64, "utf8")
    .digest("base64url");
}

function encodeSignedToken(payload: object, secret: string): string {
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = sign(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

function decodeSignedToken<T>(token: string | undefined, secret: string): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return null;

  const expectedSig = sign(payloadB64, secret);
  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (
    sigBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    return JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as T;
  } catch {
    return null;
  }
}

export function createGoogleOAuthTransaction(): {
  state: string;
  codeVerifier: string;
  codeChallenge: string;
  signedCookieValue: string;
} {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("Signing secret is not configured for Google OAuth.");
  }
  const state = crypto.randomBytes(24).toString("base64url");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier, "ascii")
    .digest("base64url");

  const payload: OAuthTxPayload = {
    state,
    codeVerifier,
    exp: Math.floor(Date.now() / 1000) + OAUTH_TX_TTL_SECONDS,
  };

  return {
    state,
    codeVerifier,
    codeChallenge,
    signedCookieValue: encodeSignedToken(payload, secret),
  };
}

export function verifyGoogleOAuthTransaction(
  cookieValue: string | undefined,
  returnedState: string | null
): { ok: true; codeVerifier: string } | { ok: false } {
  const secret = getSigningSecret();
  if (!secret || !returnedState) return { ok: false };
  const payload = decodeSignedToken<OAuthTxPayload>(cookieValue, secret);
  if (!payload) return { ok: false };
  const now = Math.floor(Date.now() / 1000);
  if (payload.exp <= now) return { ok: false };

  const a = Buffer.from(payload.state, "utf8");
  const b = Buffer.from(returnedState, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false };
  }

  return { ok: true, codeVerifier: payload.codeVerifier };
}

export function createVisitorSessionToken(user: GoogleVisitorSession): string {
  const secret = getSigningSecret();
  if (!secret || !user) {
    throw new Error("Cannot create visitor session token.");
  }
  const now = Math.floor(Date.now() / 1000);
  const payload: VisitorTokenPayload = {
    name: user.name,
    email: user.email,
    iat: now,
    exp: now + VISITOR_SESSION_TTL_SECONDS,
  };
  return encodeSignedToken(payload, secret);
}

export function verifyVisitorSessionToken(
  token: string | undefined
): GoogleVisitorSession | null {
  const secret = getSigningSecret();
  if (!secret) return null;
  const payload = decodeSignedToken<VisitorTokenPayload>(token, secret);
  if (!payload) return null;
  const now = Math.floor(Date.now() / 1000);
  if (
    !payload.name ||
    !payload.email ||
    typeof payload.exp !== "number" ||
    payload.exp <= now
  ) {
    return null;
  }
  return {
    name: payload.name,
    email: payload.email,
  };
}

export async function getGoogleVisitorSession(): Promise<GoogleVisitorSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(VISITOR_COOKIE_NAME)?.value;
  return verifyVisitorSessionToken(token);
}

export function resolveRedirectBaseUrl(requestUrl: string): string {
  const configured = process.env.APP_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const url = new URL(requestUrl);
  return `${url.protocol}//${url.host}`;
}
