import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { RevenueBoard } from "@/components/revenue-board";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Revenue",
  description:
    "Follow an offer from requested to paid, and see which payouts count as school revenue.",
};

export default function RevenuePage() {
  return (
    <div className={`${container} py-12 lg:py-16`}>
      <PageIntro
        eyebrow="Revenue"
        title="The money trail is the offer status."
        description="An offer starts as a demo request. No buyer is contacted. Simulated buttons walk it to offered, accepted, picked up, and paid. Accepted, picked up, and paid amounts are demo revenue, not cash collected."
      />
      <RevenueBoard />
    </div>
  );
}
