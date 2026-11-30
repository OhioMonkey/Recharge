import type { Metadata } from "next";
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
        description="Request an offer after the estimate. Status moves from requested to offered, accepted, picked up, and paid. Buyer replies here are simulated. Accepted and paid offers feed dashboard revenue."
      />
      <OffersBoard />
    </div>
  );
}
