import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = {
  title: "Revenue tracking",
  description:
    "Coming soon: track offers, payouts, and the value kept out of the landfill.",
};

export default function RevenuePage() {
  return (
    <ComingSoon
      eyebrow="Revenue tracking"
      title="See the dollars, not just the disposal."
      description="Coming soon. Schools will see offers, accepted payouts, and a running total of the value kept out of the landfill. This starter already totals estimated value on the dashboard. The money trail comes next."
    />
  );
}