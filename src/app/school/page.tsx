"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Field } from "@/components/field";
import { btnPrimary, card, container, inputClass } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { ACCOUNT_SETUP_NOTE } from "@/lib/sample-mode";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

export default function SchoolPage() {
  const account = useAccount();
  const [email, setEmail] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLink(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter the staff email.");
      return;
    }
    const supabase = getSupabase();
    if (!supabase || !account.schoolId) {
      setError("Create a school before inviting staff.");
      return;
    }
    setPending(true);
    const { data, error: insertError } = await supabase
      .from("school_invites")
      .insert({ school_id: account.schoolId, email: email.trim().toLowerCase(), role: "staff" })
      .select("token")
      .single();
    setPending(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    const token = typeof data?.token === "string" ? data.token : "";
    setLink(`${window.location.origin}/join?token=${token}`);
  }

  return (
    <div className={`${container} py-12`}>
      <div className={`${card} mx-auto max-w-lg p-6 sm:p-8`}>
        <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">Staff</p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">Invite a colleague</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {!isSupabaseConfigured()
            ? ACCOUNT_SETUP_NOTE
            : account.schoolName
              ? `${account.schoolName}. Send the link. They sign in with the same email and join this school.`
              : "Sign in and create a school first."}
        </p>
        <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
          <Field id="staff_email" label="Staff email" required>
            <input
              id="staff_email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClass(Boolean(error))}
            />
          </Field>
          {error ? (
            <p role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
          ) : null}
          {link ? (
            <p className="break-all rounded-lg bg-forest-soft px-3 py-2 text-sm text-ink">
              Invite link: <a href={link}>{link}</a>
            </p>
          ) : null}
          <button type="submit" className={`${btnPrimary} w-full`} disabled={pending || !account.schoolId}>
            {pending ? "Creating the invite…" : "Create invite link"}
          </button>
        </form>
        <p className="mt-4 text-sm">
          <Link href="/onboarding" className="font-semibold text-forest underline">
            School setup
          </Link>
        </p>
      </div>
    </div>
  );
}
