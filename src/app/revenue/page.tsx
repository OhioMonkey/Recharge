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
        description="An offer starts as requested. A simulated buyer replies, the school accepts, the devices are picked up, and the payout is marked paid. Accepted, picked up, and paid offers are the revenue on the dashboard."
      />
      <RevenueBoard />
    </div>
  );
}
