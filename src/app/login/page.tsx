import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";
import { card, container, focusRing } from "@/components/ui";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to a Recharge school account, or continue without one.",
};

export default function LoginPage() {
  return (
    <div className={`${container} py-12 sm:py-16`}>
      <div className={`${card} mx-auto w-full max-w-md p-6 sm:p-8`}>
        <Logo markSize={40} textClassName="text-2xl" />
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight text-ink">
          Sign in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          School accounts are optional. The device log works in this browser
          either way.
        </p>
        <Suspense fallback={<p className="mt-6 text-sm text-muted">Loading sign-in…</p>}>
          <LoginForm />
        </Suspense>
        <p className="mt-6 border-t border-line pt-4 text-sm">
          <Link
            href="/"
            className={`font-semibold text-forest ${focusRing} rounded-md`}
          >
            Back to home
          </Link>
        </p>
      </div>
    </div>
  );
}
