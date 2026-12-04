import { NextRequest, NextResponse } from "next/server";
import {
  createGoogleOAuthTransaction,
  getGoogleOAuthConfig,
  OAUTH_STATE_COOKIE_NAME,
  resolveRedirectBaseUrl,
} from "@/lib/google-oauth";

export async function GET(req: NextRequest) {
  const cfg = getGoogleOAuthConfig();
  const baseUrl = resolveRedirectBaseUrl(req.url);

  if (!cfg.configured) {
    return NextResponse.redirect(
      `${baseUrl}/confessions?google_error=not_configured#submit`
    );
  }

  try {
    const tx = createGoogleOAuthTransaction();
    const callbackUrl = `${baseUrl}/api/auth/google/callback`;

    const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authUrl.searchParams.set("client_id", cfg.clientId);
    authUrl.searchParams.set("redirect_uri", callbackUrl);
    authUrl.searchParams.set("response_type", "code");
    authUrl.searchParams.set("scope", "openid email profile");
    authUrl.searchParams.set("state", tx.state);
    authUrl.searchParams.set("code_challenge", tx.codeChallenge);
    authUrl.searchParams.set("code_challenge_method", "S256");
    authUrl.searchParams.set("access_type", "online");
    authUrl.searchParams.set("prompt", "select_account");

    const res = NextResponse.redirect(authUrl.toString());
    res.cookies.set(OAUTH_STATE_COOKIE_NAME, tx.signedCookieValue, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 10,
    });
    return res;
  } catch (error) {
    console.error("Google OAuth start error:", error);
    return NextResponse.redirect(
      `${baseUrl}/confessions?google_error=oauth_start_failed#submit`
    );
  }
}
