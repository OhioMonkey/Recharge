import type { Metadata } from "next";
import { DeviceDashboard } from "@/components/device-dashboard";
import { PageIntro } from "@/components/page-intro";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Pounds of e-waste diverted, estimated CO2e, reuse versus recycling, and revenue from accepted offers.",
};

export default function DashboardPage() {
  return (
    <div className={`${container} py-12 lg:py-16`}>
      <PageIntro
        eyebrow="Impact"
        title="What this school has kept in play"
        description="Pounds diverted, CO2e avoided, and dollars from accepted or paid offers. Weights and climate figures are estimates. The list underneath is the inventory those numbers come from."
      />
      <DeviceDashboard />
    </div>
  );
}
