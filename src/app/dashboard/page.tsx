import type { Metadata } from "next";
import { DeviceDashboard } from "@/components/device-dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "See every device the school has logged, plus the count and total estimated value.",
};

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 lg:py-16">
      <p className="text-sm font-medium tracking-[0.16em] text-moss uppercase">
        Inventory
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        What the school has logged
      </h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
        A running list of retired devices, with a count and the estimated
        value that would otherwise leave no paper trail.
      </p>
      <DeviceDashboard />
    </div>
  );
}
