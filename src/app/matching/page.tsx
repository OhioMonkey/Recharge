import type { Metadata } from "next";
import Link from "next/link";
import { BuyerMap } from "@/components/buyer-map";
import { PageIntro } from "@/components/page-intro";
import { btnPrimary, btnSecondary, card, container } from "@/components/ui";
import { buyerKindLabel, quoteMockBuyers } from "@/lib/buyers";
import { formatCurrency, formatMiles, formatRange } from "@/lib/format";
import { mockEstimate, type ValuationInput } from "@/lib/valuation";

export const metadata: Metadata = {
  title: "Refurbisher matching",
  description:
    "See how a device estimate becomes buyer pins around a sample Menlo Park campus, then request an offer.",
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
    title: "Match the buyer to the condition",
    body: "Refurbishers pay more for working devices. Parts buyers pay more when the device is only useful for parts.",
  },
  {
    title: "Pick a pin and request",
    body: "Distance is measured from a sample campus in Menlo Park. Requesting an offer saves it at status requested. The reply is simulated.",
  },
] as const;

export default function MatchingPage() {
  const estimate = mockEstimate(EXAMPLE);
  const quotes = quoteMockBuyers(EXAMPLE, estimate);

  return (
    <div className={`${container} py-12 lg:py-16`}>
      <PageIntro
        eyebrow="Matching"
        title="Buyers, pinned to a sample campus."
        description="Recharge keeps five fictional refurbishers and parts buyers around Menlo Park. The map shows what each would pay for one example device. Your own log uses the same rules on the device you enter."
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
          Where the sample buyers sit
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          Example pins for one working Dell Chromebook, {formatRange(estimate.low, estimate.high)}.
          The lime dot is the sample campus. Payouts are demo prices, not live quotes.
        </p>
        <div className="mt-5 h-80 min-w-0 overflow-hidden rounded-2xl border border-line sm:h-[28rem]">
          <BuyerMap offers={quotes} />
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {quotes.map((quote) => (
            <li key={quote.buyer.id} className={`${card} min-w-0 px-4 py-3`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-ink">{quote.buyer.name}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {buyerKindLabel(quote.buyer.kind)} · {quote.buyer.city} ·{" "}
                    {formatMiles(quote.distanceMiles)}
                  </p>
                </div>
                <p className="shrink-0 font-semibold text-forest tabular-nums">
                  {formatCurrency(quote.payout)}
                </p>
              </div>
            </li>
          ))}
        </ul>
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
