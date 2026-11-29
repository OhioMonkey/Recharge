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
      description="Coming soon. Recharge will match each logged device with local refurbishers and parts buyers, so a school can send retired tech to someone who will reuse it instead of hauling it to the landfill."
    />
  );
}
