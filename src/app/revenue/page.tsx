import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, btnSecondary, card, container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Revenue",
  description: "Accepted, picked up, and paid offers are the revenue on the dashboard.",
};

export default function RevenuePage() {
  return (
    <div className={`${container} py-16 sm:py-24`}>
      <div className={`${card} mx-auto max-w-3xl p-8 sm:p-10`}>
        <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
          Revenue
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance text-ink sm:text-5xl">
          The money trail is the offer status.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          An offer starts as requested. Simulate the buyer, accept it, mark it picked
          up, then mark it paid. Accepted, picked up, and paid offers add up as revenue
          on the dashboard. The device range is a separate demo estimate of what the
          pile might be worth before anyone agrees.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/offers" prefetch className={btnPrimary}>
            View offers
          </Link>
          <Link href="/dashboard" prefetch className={btnSecondary}>
            View the dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
