"use client";

import { useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { btnPrimary, describedBy, inputClass } from "@/components/ui";
import { SAMPLE_MODE_NOTE } from "@/lib/sample-mode";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

type Errors = {
  email?: string;
};

export function LoginForm() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageTone, setMessageTone] = useState<"info" | "error">("info");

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
      setMessage(
        `${SAMPLE_MODE_NOTE} Sign-in starts when a school account is connected. You can keep logging devices in this browser.`,
      );
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setMessageTone("info");
      setMessage(
        `${SAMPLE_MODE_NOTE} Sign-in starts when a school account is connected. You can keep logging devices in this browser.`,
      );
      return;
    }

    setPending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: { emailRedirectTo: `${window.location.origin}/login` },
    });
    setPending(false);
    if (error) {
      setMessageTone("error");
      setMessage(error.message);
      return;
    }
    setMessageTone("info");
    setMessage("Check your email for a sign-in link. It signs you in on this device.");
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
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

      <button type="submit" className={`${btnPrimary} w-full`} disabled={pending}>
        {pending ? "Sending the link…" : "Email me a sign-in link"}
      </button>

      <p className="text-sm leading-relaxed text-muted">
        {configured
          ? "A magic link signs you in. No password. After that, create your school or accept an invite."
          : SAMPLE_MODE_NOTE}
      </p>
    </form>
  );
}
