import type { Metadata } from "next";
import { DeviceForm } from "@/components/device-form";
import { PageIntro } from "@/components/page-intro";
import { card, container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Log a device",
  description:
    "Snap a photo of a retired device, see a demo resale range and the pounds kept out of the landfill, then request a buyer offer.",
};

export default function LogPage() {
  return (
    <div className={`${container} py-12 lg:py-16`}>
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div>
          <PageIntro
            eyebrow="Inventory"
            title="Start with a photo."
            description="Snap the device, or choose a picture. Recharge reads it when a vision model is available, then shows a demo dollar range, the pounds kept out of the landfill, and sample buyers. Correct anything that looks wrong."
          />
          <DeviceForm />
        </div>
        <aside className={`${card} p-5 text-sm leading-relaxed text-muted lg:mt-28`}>
          <p className="font-semibold text-ink">What you are looking at</p>
          <ul className="mt-3 list-disc space-y-2 pl-4">
            <li>The photo is compressed to about 1 MB before upload.</li>
            <li>If the photo cannot be read, you get a labeled sample estimate and correct the type, brand, and condition.</li>
            <li>Prices follow type, brand, model, and condition rules.</li>
            <li>Pounds and CO2e use typical weights, labeled as estimates.</li>
            <li>Request offer saves the device and starts a status you can advance.</li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
