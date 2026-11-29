import type { Metadata } from "next";
import { DeviceDashboard } from "@/components/device-dashboard";
import { PageIntro } from "@/components/page-intro";
import { container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "See every device the school has logged, plus the count and total estimated value.",
};

export default function DashboardPage() {
  return (
    <div className={`${container} py-12 lg:py-16`}>
      <PageIntro
        eyebrow="Inventory"
        title="What the school has logged"
        description="A running list of retired devices, with a count and the estimated value that would otherwise leave no paper trail."
      />
      <DeviceDashboard />
    </div>
  );
}
