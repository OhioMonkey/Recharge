"use client";

import { useEffect, useRef } from "react";
import { buyerKindLabel, type BuyerQuote } from "@/lib/buyers";
import { formatCurrency, formatMiles, formatRange } from "@/lib/format";
import type { ValuationEstimate } from "@/lib/valuation";
import { BuyerMap } from "@/components/buyer-map";
import { btnGhost, btnPrimary, card } from "@/components/ui";

export function ValuationResults({
  estimate,
  quotes,
  saving,
  saveError,
  onSave,
  onDiscard,
}: {
  estimate: ValuationEstimate;
  quotes: BuyerQuote[];
  saving: boolean;
  saveError: string | null;
  onSave: () => void;
  onDiscard: () => void;
}) {
  const best = quotes.reduce((max, quote) => Math.max(max, quote.payout), 0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <section
      aria-labelledby="estimate-heading"
      className={`${card} mt-8 scroll-mt-24 p-5 sm:p-6`}
    >
      <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
        Demo estimate
      </p>
      <h2
        id="estimate-heading"
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 scroll-mt-28 font-display text-4xl font-semibold tracking-tight text-ink outline-none sm:text-5xl"
      >
        {formatRange(estimate.low, estimate.high)}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
        {estimate.summary}
      </p>
      <p className="mt-3 text-sm text-ink">
        Midpoint {formatCurrency(estimate.midpoint)} is what gets saved on the
        log.
      </p>

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-ink">Where it could be sold</h3>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Sample refurbishers and parts buyers around Menlo Park and Palo Alto.
          Each pin is labeled with what that shop would pay. These are not live
          bids.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          <div
            className="h-72 overflow-hidden rounded-2xl border border-line sm:h-96 lg:col-span-3"
            role="region"
            aria-label="Map of sample buyers near Menlo Park"
          >
            <BuyerMap offers={quotes} />
          </div>
          <ol className="space-y-2 lg:col-span-2">
            {quotes.map((quote) => {
              const highest = quote.payout === best && quotes.length > 1;
              return (
                <li
                  key={quote.buyer.id}
                  className="rounded-xl border border-line bg-paper px-3 py-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">{quote.buyer.name}</p>
                      <p className="mt-0.5 text-sm text-muted">
                        {buyerKindLabel(quote.buyer.kind)} · {quote.buyer.city} ·{" "}
                        {formatMiles(quote.distanceMiles)}
                      </p>
                    </div>
                    <p className="shrink-0 font-semibold tabular-nums text-forest">
                      {formatCurrency(quote.payout)}
                    </p>
                  </div>
                  {highest ? (
                    <p className="mt-2 inline-flex rounded-full bg-lime px-2 py-0.5 text-xs font-semibold text-ink">
                      Highest offer
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {saveError ? (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger"
        >
          {saveError}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className={btnPrimary}
          onClick={onSave}
          disabled={saving}
        >
          {saving ? "Saving…" : "Save to the log"}
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={onDiscard}
          disabled={saving}
        >
          Discard estimate
        </button>
      </div>
    </section>
  );
}
