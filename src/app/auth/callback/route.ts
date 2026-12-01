import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { acceptSignInPost, authErrorMessage, readAuthLink } from "@/lib/auth-redirect";
import { createAuthServerClient } from "@/lib/supabase-server";

function loginRedirect(request: NextRequest, params: URLSearchParams) {
  const url = new URL("/login", request.url);
  params.forEach((value, key) => url.searchParams.set(key, value));
  return NextResponse.redirect(url);
}

/**
 * GET does not exchange the code. Email scanners prefetch links, and exchanging
 * here would burn a one-time token before the person clicks. The login page
 * asks them to finish, then POSTs back.
 */
export async function GET(request: NextRequest) {
  const link = readAuthLink(request.nextUrl.search);
  if (link.error || link.errorDescription) {
    return loginRedirect(
      request,
      new URLSearchParams({ error: authErrorMessage(link.errorDescription || link.error || "") }),
    );
  }
  const params = new URLSearchParams({ confirm: "1" });
  if (link.code) params.set("code", link.code);
  if (link.tokenHash) params.set("token_hash", link.tokenHash);
  if (link.otpType) params.set("type", link.otpType);
  if (!link.code && !link.tokenHash) {
    return loginRedirect(request, new URLSearchParams({ error: "That sign-in link did not include a code." }));
  }
  return loginRedirect(request, params);
}

export async function POST(request: NextRequest) {
  const form = await request.formData();
  const allowed = acceptSignInPost({
    requestUrl: request.url,
    origin: request.headers.get("origin"),
    referer: request.headers.get("referer"),
    confirm: String(form.get("confirm") ?? ""),
  });
  if (!allowed) {
    return loginRedirect(
      request,
      new URLSearchParams({
        error: "Sign-in was not started from this site. Open the email link and press Finish sign-in.",
      }),
    );
  }
  const code = String(form.get("code") ?? "");
  const tokenHash = String(form.get("token_hash") ?? "");
  const otpType = String(form.get("type") ?? "");
  const link = readAuthLink(
    `?code=${encodeURIComponent(code)}&token_hash=${encodeURIComponent(tokenHash)}&type=${encodeURIComponent(otpType)}`,
  );
  const { supabase, apply } = createAuthServerClient(request);
  if (!supabase) {
    return apply(loginRedirect(request, new URLSearchParams({ error: "School sign-in is not configured on this server." })));
  }

  const result = link.tokenHash
    ? await supabase.auth.verifyOtp({
        token_hash: link.tokenHash,
        type: (link.otpType ?? "email") as EmailOtpType,
      })
    : link.code
      ? await supabase.auth.exchangeCodeForSession(link.code)
      : { error: { message: "That sign-in link did not include a code." } };

  if (result.error) {
    return apply(
      loginRedirect(request, new URLSearchParams({ error: authErrorMessage(result.error.message) })),
    );
  }
  return apply(NextResponse.redirect(new URL("/onboarding", request.url)));
}
