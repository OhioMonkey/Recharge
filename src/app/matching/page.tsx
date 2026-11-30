import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, btnSecondary, card, container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Refurbisher matching",
  description: "Sample buyers appear on the device log, with distance and a demo payout.",
};

export default function MatchingPage() {
  return (
    <div className={`${container} py-16 sm:py-24`}>
      <div className={`${card} mx-auto max-w-3xl p-8 sm:p-10`}>
        <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
          Refurbisher matching
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-balance text-ink sm:text-5xl">
          Buyers are on the estimate, not a waiting list.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
          After a photo or a typed device, Recharge lists sample refurbishers and parts
          buyers around Menlo Park. Each pin is a demo payout. Pick one and request an
          offer. A live buyer network is still sample data.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/log" prefetch className={btnPrimary}>
            Snap a photo
          </Link>
          <Link href="/offers" prefetch className={btnSecondary}>
            View offers
          </Link>
        </div>
      </div>
    </div>
  );
}
