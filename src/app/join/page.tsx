"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { btnPrimary, card, container, focusRing } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { ACCOUNT_SETUP_NOTE } from "@/lib/sample-mode";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

function JoinForm() {
  const account = useAccount();
  const token = useSearchParams().get("token") ?? "";
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function accept() {
    setError(null);
    const supabase = getSupabase();
    if (!isSupabaseConfigured() || !supabase) {
      setError(ACCOUNT_SETUP_NOTE);
      return;
    }
    if (!account.email) {
      setError("Open the sign-in link for this email, then come back to this invite.");
      return;
    }
    setPending(true);
    const { error: acceptError } = await supabase.rpc("accept_school_invite", { invite_token: token });
    setPending(false);
    if (acceptError) {
      setError(acceptError.message);
      return;
    }
    setMessage("You joined the school. Continue to the log.");
  }

  return (
    <div className={`${card} mx-auto max-w-lg p-6 sm:p-8`}>
      <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">Join a school</h1>
      <p className="mt-3 text-sm leading-relaxed text-muted">
        {!isSupabaseConfigured()
          ? ACCOUNT_SETUP_NOTE
          : account.email
            ? `Signed in as ${account.email}.`
            : "Sign in with the invited email first."}{" "}
        The invite only works for that email.
      </p>
      {error ? (
        <p role="alert" className="mt-4 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      {message ? (
        <p role="status" className="mt-4 text-sm text-ink">
          {message}
        </p>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className={btnPrimary} onClick={() => void accept()} disabled={pending || !token}>
          {pending ? "Joining…" : "Accept invite"}
        </button>
        <Link href="/login" className={`inline-flex min-h-11 items-center font-semibold text-forest underline ${focusRing}`}>
          Sign in
        </Link>
      </div>
    </div>
  );
}

export default function JoinPage() {
  return (
    <div className={`${container} py-12`}>
      <Suspense fallback={<p className="text-sm text-muted">Loading the invite…</p>}>
        <JoinForm />
      </Suspense>
    </div>
  );
}
