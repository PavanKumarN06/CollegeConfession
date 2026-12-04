import { NextRequest, NextResponse } from "next/server";
import {
  createVisitorSessionToken,
  getGoogleOAuthConfig,
  OAUTH_STATE_COOKIE_NAME,
  resolveRedirectBaseUrl,
  verifyGoogleOAuthTransaction,
  VISITOR_COOKIE_NAME,
} from "@/lib/google-oauth";

export async function GET(req: NextRequest) {
  const baseUrl = resolveRedirectBaseUrl(req.url);
  const { searchParams } = new URL(req.url);

  const errorParam = searchParams.get("error");
  if (errorParam) {
    const res = NextResponse.redirect(
      `${baseUrl}/confessions?google_error=cancelled#submit`
    );
    res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return res;
  }

  const cfg = getGoogleOAuthConfig();
  if (!cfg.configured) {
    return NextResponse.redirect(
      `${baseUrl}/confessions?google_error=not_configured#submit`
    );
  }

  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const txCookie = req.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;

  const verified = verifyGoogleOAuthTransaction(txCookie, state);
  if (!verified.ok || !code) {
    const res = NextResponse.redirect(
      `${baseUrl}/confessions?google_error=invalid_state#submit`
    );
    res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return res;
  }

  try {
    const callbackUrl = `${baseUrl}/api/auth/google/callback`;
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: callbackUrl,
        grant_type: "authorization_code",
        code_verifier: verified.codeVerifier,
      }),
    });

    if (!tokenRes.ok) {
      const res = NextResponse.redirect(
        `${baseUrl}/confessions?google_error=token_exchange_failed#submit`
      );
      res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
      return res;
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      const res = NextResponse.redirect(
        `${baseUrl}/confessions?google_error=missing_token#submit`
      );
      res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
      return res;
    }

    // Collect ONLY basic name and email for optional form prefill
    const userRes = await fetch(
      "https://openidconnect.googleapis.com/v1/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` },
      }
    );

    if (!userRes.ok) {
      const res = NextResponse.redirect(
        `${baseUrl}/confessions?google_error=userinfo_failed#submit`
      );
      res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
      return res;
    }

    const userJson = (await userRes.json()) as {
      name?: string;
      email?: string;
    };

    const name = (userJson.name ?? "").trim();
    const email = (userJson.email ?? "").trim();
    if (!name || !email) {
      const res = NextResponse.redirect(
        `${baseUrl}/confessions?google_error=incomplete_profile#submit`
      );
      res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
      return res;
    }

    const sessionToken = createVisitorSessionToken({ name, email });
    const res = NextResponse.redirect(
      `${baseUrl}/confessions?google_signed_in=1#submit`
    );
    res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    res.cookies.set(VISITOR_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 4,
    });
    return res;
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    const res = NextResponse.redirect(
      `${baseUrl}/confessions?google_error=callback_failed#submit`
    );
    res.cookies.delete(OAUTH_STATE_COOKIE_NAME);
    return res;
  }
}
