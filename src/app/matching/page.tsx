import type { Metadata } from "next";
import { ComingSoon } from "@/components/coming-soon";

export const metadata: Metadata = {
  title: "Refurbisher matching",
  description:
    "Coming soon: match logged school devices with local refurbishers and parts buyers.",
};

export default function MatchingPage() {
  return (
    <ComingSoon
      eyebrow="Refurbisher matching"
      title="Find someone nearby who wants the pile."
      description="Live matching is coming soon. The device log already shows the shape of it: a demo resale range and sample buyers around Menlo Park, with distance and what each would pay."
    />
  );
}
