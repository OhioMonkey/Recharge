"use client";

import { useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { btnPrimary, describedBy, inputClass } from "@/components/ui";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

type Errors = {
  email?: string;
  password?: string;
};

export function LoginForm() {
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    if (!password) {
      next.password = "Enter your password.";
    } else if (password.length < 6) {
      next.password = "Use at least 6 characters.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      const first = next.email ? "email" : "password";
      document.getElementById(first)?.focus();
      return;
    }

    if (!configured) {
      setMessageTone("info");
      setMessage(
        "Sign-in is not connected. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable accounts. You can keep logging devices in this browser without an account.",
      );
      return;
    }

    const supabase = getSupabase();
    if (!supabase) {
      setMessageTone("info");
      setMessage(
        "Sign-in is not connected. The device log still works in this browser without an account.",
      );
      return;
    }

    setPending(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: trimmed,
      password,
    });
    setPending(false);
    if (error) {
      setMessageTone("error");
      setMessage(error.message);
      return;
    }
    setMessageTone("info");
    setMessage("You are signed in.");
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
      <Field
        id="password"
        label="Password"
        required
        error={errors.password}
        hint="At least 6 characters."
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          aria-invalid={errors.password ? true : undefined}
          aria-describedby={describedBy("password", true, Boolean(errors.password))}
          className={inputClass(Boolean(errors.password))}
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
        {pending ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-sm leading-relaxed text-muted">
        {configured
          ? "This uses your Supabase project’s email and password sign-in."
          : "Supabase is not configured in this environment, so sign-in stays on this page."}
      </p>
    </form>
  );
}
