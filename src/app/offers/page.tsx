import type { Metadata } from "next";
import { Suspense } from "react";
import { OffersBoard } from "@/components/offers-board";
import { PageIntro } from "@/components/page-intro";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Offers",
  description:
    "Track a device from a requested buyer offer through offered, accepted, picked up, and paid.",
};

export default function OffersPage() {
  return (
    <div className={`${container} py-12 lg:py-16`}>
      <PageIntro
        eyebrow="Offers"
        title="From a photo to a payout."
        description="A request is a demo. No shop is contacted. Status moves from requested to offered, accepted, picked up, and paid only when you press the simulated buttons. Accepted and paid amounts are demo revenue."
      />
      <Suspense fallback={null}>
        <OffersBoard />
      </Suspense>
    </div>
  );
}
