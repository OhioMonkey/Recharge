/** The production site. Email links must not fall back to localhost when this build is deployed. */
export const PRODUCTION_ORIGIN = "https://recharge-deskside.vercel.app";

const LOCAL_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/i;

export function authCallbackUrl(input: {
  currentOrigin: string;
  siteUrl?: string | null;
  vercelEnv?: string | null;
}): string {
  const configured = trimOrigin(input.siteUrl);
  const current = trimOrigin(input.currentOrigin);
  const production = input.vercelEnv === "production";
  let origin = configured || current || PRODUCTION_ORIGIN;
  if (production && isLocalOrigin(origin)) origin = PRODUCTION_ORIGIN;
  return `${origin}/auth/callback`;
}

export type AuthLinkParams = {
  code: string | null;
  tokenHash: string | null;
  otpType: string | null;
  error: string | null;
  errorDescription: string | null;
};

const OTP_TYPES = new Set(["email", "signup", "magiclink", "recovery", "invite", "email_change"]);

export function readAuthLink(search: string, hash = ""): AuthLinkParams {
  const query = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const fragment = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);
  const error = query.get("error") || fragment.get("error");
  const errorDescription = query.get("error_description") || fragment.get("error_description");
  const otpType = query.get("type");
  return {
    code: query.get("code"),
    tokenHash: query.get("token_hash"),
    otpType: otpType && OTP_TYPES.has(otpType) ? otpType : null,
    error,
    errorDescription,
  };
}

export function isSixDigitCode(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}

type OtpResult = { error: { message: string } | null };

/**
 * The sign-in code is checked as an email OTP. A brand-new address can arrive
 * as a signup confirmation instead, so that type is tried only after email fails.
 */
export async function verifySignInCode(
  verify: (type: "email" | "signup") => Promise<OtpResult>,
): Promise<OtpResult> {
  const emailResult = await verify("email");
  if (!emailResult.error) return emailResult;
  const signupResult = await verify("signup");
  if (!signupResult.error) return signupResult;
  return emailResult;
}

/** A sign-in POST is accepted only from this site, after the person presses Finish sign-in. */
export function acceptSignInPost(input: {
  requestUrl: string;
  origin: string | null;
  referer: string | null;
  confirm: string | null;
}): boolean {
  if (input.confirm !== "1") return false;
  let expected: string;
  try {
    expected = new URL(input.requestUrl).origin;
  } catch {
    return false;
  }
  const source = input.origin?.trim() || input.referer?.trim() || "";
  if (!source) return false;
  try {
    return new URL(source).origin === expected;
  } catch {
    return false;
  }
}

export function authErrorMessage(raw: string): string {
  const text = raw.replace(/\+/g, " ").trim();
  if (!text) return "Sign-in did not complete.";
  if (/code verifier/i.test(text)) {
    return "This link was opened in a different browser from the one that requested it. Enter the 6-digit code from the same email instead.";
  }
  if (/redirect/i.test(text) && /not allowed|invalid/i.test(text)) {
    return `${text} In Supabase, add ${PRODUCTION_ORIGIN}/auth/callback under Authentication → URL configuration → Redirect URLs.`;
  }
  if (/expired|invalid.*otp|otp_expired/i.test(text)) {
    return "That code or link has expired. Request a new email.";
  }
  return text;
}

function trimOrigin(value: string | null | undefined): string | null {
  const trimmed = value?.trim().replace(/\/$/, "") ?? "";
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.origin;
  } catch {
    return null;
  }
}

function isLocalOrigin(origin: string): boolean {
  try {
    return LOCAL_HOST.test(new URL(origin).host);
  } catch {
    return false;
  }
}
