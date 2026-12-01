"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { btnPrimary, card, container, describedBy, focusRing, inputClass } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { ACCOUNT_SETUP_NOTE } from "@/lib/sample-mode";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

export default function OnboardingPage() {
  const account = useAccount();
  const router = useRouter();
  const [name, setName] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setError("Enter the school name.");
      return;
    }
    const supabase = getSupabase();
    if (!supabase || !account.email) {
      setError("Sign in with the email link first.");
      return;
    }
    setPending(true);
    const { error: createError } = await supabase.rpc("create_school", { school_name: trimmed });
    setPending(false);
    if (createError) {
      setError(createError.message);
      return;
    }
    setMessage(`${trimmed} is ready.`);
    router.push("/log");
    router.refresh();
  }

  return (
    <div className={`${container} py-12`}>
      <div className={`${card} mx-auto max-w-lg p-6 sm:p-8`}>
        <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">Onboarding</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">Create your school</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {!isSupabaseConfigured()
            ? ACCOUNT_SETUP_NOTE
            : account.email
              ? `Signed in as ${account.email}. This school owns the devices, photos, and offers you save.`
              : "Sign in with an email link first. The judge demo on the home page does not need an account."}
        </p>
        {account.schoolName ? (
          <p className="mt-4 text-sm text-ink">
            You already belong to {account.schoolName}.{" "}
            <Link href="/school" className={`font-semibold text-forest underline ${focusRing}`}>
              Invite staff
            </Link>
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <Field id="school_name" label="School name" required error={error ?? undefined}>
              <input
                id="school_name"
                autoComplete="organization"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={describedBy("school_name", false, Boolean(error))}
                className={inputClass(Boolean(error))}
              />
            </Field>
            {message ? (
              <p role="status" className="text-sm text-ink">
                {message}
              </p>
            ) : null}
            <button type="submit" className={`${btnPrimary} w-full`} disabled={pending || !account.email}>
              {pending ? "Creating…" : "Create school"}
            </button>
          </form>
        )}
        {!account.configured ? (
          <p className="mt-4 text-sm text-muted">
            Supabase is not connected in this environment, so accounts stay off and the demo uses this browser.
          </p>
        ) : null}
      </div>
    </div>
  );
}
