"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Field } from "@/components/field";
import { btnPrimary, describedBy, inputClass } from "@/components/ui";
import { authCallbackUrl, authErrorMessage, isSixDigitCode, readAuthLink, verifySignInCode } from "@/lib/auth-redirect";
import { ACCOUNT_SETUP_NOTE, SAMPLE_MODE_NOTE } from "@/lib/sample-mode";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

type Errors = {
  email?: string;
  code?: string;
};

export function LoginForm() {
  const configured = isSupabaseConfigured();
  const router = useRouter();
  const params = useSearchParams();
  const link = readAuthLink(params.toString());
  const linkError = params.get("error");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(linkError ? authErrorMessage(linkError) : null);
  const [messageTone, setMessageTone] = useState<"info" | "error">(linkError ? "error" : "info");
  const needsConfirm = params.get("confirm") === "1" && Boolean(link.code || link.tokenHash);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const next: Errors = {};
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      next.email = "Enter a valid email address.";
    }
    setErrors(next);
    if (next.email) {
      document.getElementById("email")?.focus();
      return;
    }

    if (!configured) {
      setMessageTone("info");
      setMessage(ACCOUNT_SETUP_NOTE);
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setMessageTone("info");
      setMessage(ACCOUNT_SETUP_NOTE);
      return;
    }

    setPending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: {
        emailRedirectTo: authCallbackUrl({
          currentOrigin: window.location.origin,
          siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
          vercelEnv: process.env.NEXT_PUBLIC_VERCEL_ENV,
        }),
      },
    });
    setPending(false);
    if (error) {
      setMessageTone("error");
      setMessage(authErrorMessage(error.message));
      return;
    }
    setMessageTone("info");
    setMessage(
      "Check your email. Open the link in this browser and press Finish sign-in, or enter the 6-digit code here. The code works even if the link opens somewhere else.",
    );
  }

  async function onCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const trimmedEmail = email.trim();
    const trimmedCode = code.trim();
    const next: Errors = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) next.email = "Enter the same email the code was sent to.";
    if (!isSixDigitCode(trimmedCode)) next.code = "Enter the 6-digit code from the email.";
    setErrors(next);
    if (next.email || next.code) return;
    const supabase = getSupabase();
    if (!supabase) {
      setMessageTone("info");
      setMessage(ACCOUNT_SETUP_NOTE);
      return;
    }
    setPending(true);
    const { error } = await verifySignInCode((type) =>
      supabase.auth.verifyOtp({
        email: trimmedEmail,
        token: trimmedCode,
        type,
      }),
    );
    setPending(false);
    if (error) {
      setMessageTone("error");
      setMessage(authErrorMessage(error.message));
      return;
    }
    router.push("/onboarding");
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-6">
      {message ? (
        <p
          role="alert"
          className={
            messageTone === "error"
              ? "rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger"
              : "rounded-lg border border-forest/20 bg-forest-soft px-3 py-2 text-sm text-ink"
          }
        >
          {message}
        </p>
      ) : null}

      {needsConfirm ? (
        <form method="post" action="/auth/callback" className="space-y-3">
          <p className="text-sm leading-relaxed text-ink">
            This browser received a sign-in link. Finish here so the one-time code is used by you, not by an email
            scanner that opens links first.
          </p>
          <input type="hidden" name="confirm" value="1" />
          {link.code ? <input type="hidden" name="code" value={link.code} /> : null}
          {link.tokenHash ? <input type="hidden" name="token_hash" value={link.tokenHash} /> : null}
          {link.otpType ? <input type="hidden" name="type" value={link.otpType} /> : null}
          <button type="submit" className={`${btnPrimary} w-full`}>
            Finish sign-in
          </button>
        </form>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field
          id="email"
          label="Email"
          required
          error={errors.email}
          hint="Use the email on the school account."
        >
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            spellCheck={false}
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy("email", true, Boolean(errors.email))}
            className={inputClass(Boolean(errors.email))}
          />
        </Field>
        <button type="submit" className={`${btnPrimary} w-full`} disabled={pending}>
          {pending ? "Sending the email…" : "Email me a sign-in link"}
        </button>
        <p className="text-sm leading-relaxed text-muted">
          {configured
            ? "A magic link and a 6-digit code are sent. No password. After sign-in, create your school or accept an invite."
            : `${SAMPLE_MODE_NOTE} ${ACCOUNT_SETUP_NOTE}`}
        </p>
      </form>

      {configured ? (
        <form onSubmit={onCode} className="space-y-4 border-t border-line pt-4" noValidate>
          <Field
            id="otp"
            label="6-digit code"
            error={errors.code}
            hint="Use this if the link opened in another browser or app."
          >
            <input
              id="otp"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
              aria-invalid={errors.code ? true : undefined}
              aria-describedby={describedBy("otp", true, Boolean(errors.code))}
              className={inputClass(Boolean(errors.code))}
            />
          </Field>
          <button type="submit" className={`${btnPrimary} w-full`} disabled={pending}>
            {pending ? "Checking the code…" : "Sign in with code"}
          </button>
        </form>
      ) : null}
    </div>
  );
}
