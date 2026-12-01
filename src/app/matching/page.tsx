import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { ShopSearch } from "@/components/shop-search";
import { btnPrimary, btnSecondary, card, container } from "@/components/ui";
import { formatRange } from "@/lib/format";
import { mockEstimate, type ValuationInput } from "@/lib/valuation";

export const metadata: Metadata = {
  title: "Refurbisher matching",
  description:
    "Find electronics recyclers, repair shops, and computer shops near a school, then request an offer.",
};

const EXAMPLE: ValuationInput = {
  deviceType: "Laptop",
  brand: "Dell",
  model: "Chromebook 3100",
  condition: "working",
  quantity: 1,
};

const STEPS = [
  {
    title: "Start from the estimate",
    body: "Type, brand, model, and condition set a demo midpoint. That number is a rule, not a live bid.",
  },
  {
    title: "Find a real shop",
    body: "A ZIP, address, or your location looks up electronics recyclers, repair shops, and computer shops on OpenStreetMap.",
  },
  {
    title: "Pick a pin and request",
    body: "Distance is measured from the place you searched. Requesting an offer saves it at status requested. The reply is still simulated.",
  },
] as const;

export default function MatchingPage() {
  const estimate = mockEstimate(EXAMPLE);

  return (
    <div className={`${container} py-12 lg:py-16`}>
      <PageIntro
        eyebrow="Matching"
        title="Shops near the school."
        description="Enter a ZIP or address, or use your location. Recharge looks up real electronics recyclers, repair shops, and computer shops on OpenStreetMap. Payouts on the pins are still estimates. If the lookup fails, the page says so instead of showing made-up shops."
      />

      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className={`${card} min-w-0 p-5`}>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-sm font-semibold text-ink">
              {index + 1}
            </span>
            <h2 className="mt-4 font-display text-xl font-semibold text-ink">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="buyer-map-heading" className="mt-12">
        <h2 id="buyer-map-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
          Nearby shops
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Example estimates for one working Dell Chromebook, {formatRange(estimate.low, estimate.high)}.
          The lime dot is the place you searched. Pins are listings, not quotes, and the amounts are not money received.
        </p>
        <div className="mt-5">
          <ShopSearch input={EXAMPLE} estimate={estimate} />
        </div>
      </section>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/log" prefetch className={btnPrimary}>
          Snap a photo
        </Link>
        <Link href="/offers" prefetch className={btnSecondary}>
          View offers
        </Link>
      </div>
    </div>
  );
}
