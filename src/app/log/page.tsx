import type { Metadata } from "next";
import { DeviceForm } from "@/components/device-form";
import { PageIntro } from "@/components/page-intro";
import { card, container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Log a device",
  description:
    "Photograph a retired device or enter its brand, model, and condition to see a demo resale range and nearby buyers.",
};

export default function LogPage() {
  return (
    <div className={`${container} py-12 lg:py-16`}>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div>
          <PageIntro
            eyebrow="Inventory"
            title="Log a retired device"
            description="Add a photo or the details you know. Recharge returns a demo resale range and sample buyers around Menlo Park. Save the batch when the number looks right."
          />
          <DeviceForm />
        </div>
        <aside className={`${card} p-5 text-sm leading-relaxed text-muted lg:mt-28`}>
          <p className="font-semibold text-ink">What this demo does</p>
          <ul className="mt-3 list-disc space-y-2 pl-4">
            <li>The photo is previewed here and is not uploaded.</li>
            <li>Identify-from-photo reads the file name, not the image.</li>
            <li>Prices follow simple type, brand, and condition rules.</li>
            <li>Buyers are sample shops near Menlo Park and Palo Alto.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
