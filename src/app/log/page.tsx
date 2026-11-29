import type { Metadata } from "next";
import { DeviceForm } from "@/components/device-form";

export const metadata: Metadata = {
  title: "Log a device",
  description:
    "Record a retired or damaged school device: type, condition, quantity, and estimated value.",
};

export default function LogPage() {
  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_16rem] lg:py-16">
      <div>
        <p className="text-sm font-medium tracking-[0.16em] text-moss uppercase">
          Inventory
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
          Log a retired device
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Write down what the school is done with. One row is one batch: a
          type, a condition, how many, and what you think the batch is worth.
        </p>
        <DeviceForm />
      </div>
      <aside className="h-fit rounded-3xl border border-line bg-card p-5 text-sm leading-relaxed text-muted lg:mt-28">
        <p className="font-medium text-ink">What to include</p>
        <ul className="mt-3 list-disc space-y-2 pl-4">
          <li>Chargers count. A box of dead bricks is still inventory.</li>
          <li>Condition is a guess. “For parts” is a useful answer.</li>
          <li>Value can be zero if you only want it off the shelf.</li>
        </ul>
      </aside>
    </div>
  );
}
