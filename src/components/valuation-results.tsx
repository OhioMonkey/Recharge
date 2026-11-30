"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { BuyerMap } from "@/components/buyer-map";
import { SchoolImpact } from "@/components/school-impact";
import { btnGhost, btnPrimary, card } from "@/components/ui";
import { buyerKindLabel, type BuyerQuote } from "@/lib/buyers";
import { formatCurrency, formatMiles, formatPounds, formatRange } from "@/lib/format";
import { dispositionFor, weightLbs } from "@/lib/impact";
import type { ValuationEstimate } from "@/lib/valuation";

export function ValuationResults({
  estimate,
  quotes,
  deviceType,
  quantity,
  condition,
  stale,
  saving,
  saveError,
  onSave,
  onDiscard,
  selectedBuyerId,
  onSelectBuyer,
  onRequestOffer,
  requesting,
  requestError,
  requestedBuyerName,
  deferFocus = false,
}: {
  estimate: ValuationEstimate;
  quotes: BuyerQuote[];
  deviceType: string;
  quantity: number;
  condition: string;
  stale: boolean;
  saving: boolean;
  saveError: string | null;
  onSave: () => void;
  onDiscard: () => void;
  selectedBuyerId: string | null;
  onSelectBuyer: (buyerId: string) => void;
  onRequestOffer: () => void;
  requesting: boolean;
  requestError: string | null;
  requestedBuyerName: string | null;
  deferFocus?: boolean;
}) {
  const best = quotes.reduce((max, quote) => Math.max(max, quote.payout), 0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pounds = weightLbs(deviceType, quantity);
  const reuse = dispositionFor(condition) === "reuse";
  const selected = quotes.find((quote) => quote.buyer.id === selectedBuyerId) ?? null;

  useEffect(() => {
    if (deferFocus) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    headingRef.current?.scrollIntoView({
      behavior: reduce ? "auto" : "smooth",
      block: "start",
    });
    headingRef.current?.focus();
  }, [deferFocus, estimate.low, estimate.high, estimate.midpoint]);

  return (
    <section
      aria-labelledby="estimate-heading"
      className={`${card} recharge-rise mt-8 scroll-mt-24 p-5 sm:p-6`}
    >
      <p className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">
        Demo estimate
      </p>
      <h2
        id="estimate-heading"
        ref={headingRef}
        tabIndex={-1}
        className="mt-2 scroll-mt-28 font-display text-5xl font-semibold tracking-tight text-ink outline-none sm:text-6xl"
      >
        {formatRange(estimate.low, estimate.high)}
      </h2>
      <p className="mt-4 max-w-xl text-lg text-ink">
        This device keeps {formatPounds(pounds)} out of the landfill.
      </p>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Typical weight for a {deviceType.toLowerCase() || "device"}, not a scale reading.{" "}
        {reuse
          ? "Working devices are counted as reuse."
          : "This condition is counted as recycling, which avoids less CO2e than reuse."}{" "}
        {estimate.summary}
      </p>
      <p className="mt-3 text-sm text-ink">
        Midpoint {formatCurrency(estimate.midpoint)} is what gets saved on the log.
      </p>
      {stale ? (
        <p className="mt-3 text-sm font-medium text-moss" role="status">
          Details changed. Update the estimate before you request an offer.
        </p>
      ) : null}

      <div className="mt-8 border-t border-line pt-6">
        <SchoolImpact />
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-ink">Pick a buyer</h3>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Sample refurbishers and parts buyers around Menlo Park. Select one, then
          request an offer. Pins and payouts are demo prices, not live bids.
        </p>
        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          <div
            className="h-72 overflow-hidden rounded-2xl border border-line sm:h-96 lg:col-span-3"
            role="region"
            aria-label="Map of sample buyers near Menlo Park"
          >
            <BuyerMap
              offers={quotes}
              selectedId={selectedBuyerId}
              onSelect={onSelectBuyer}
            />
          </div>
          <ol className="space-y-2 lg:col-span-2">
            {quotes.map((quote) => {
              const highest = quote.payout === best && quotes.length > 1;
              const selectedRow = quote.buyer.id === selectedBuyerId;
              return (
                <li key={quote.buyer.id}>
                  <button
                    type="button"
                    aria-pressed={selectedRow}
                    onClick={() => onSelectBuyer(quote.buyer.id)}
                    className={`w-full rounded-xl border px-3 py-3 text-left ${
                      selectedRow
                        ? "border-forest bg-forest-soft"
                        : "border-line bg-paper hover:border-forest/30"
                    }`}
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
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      {requestError ? (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger"
        >
          {requestError}
        </p>
      ) : null}
      {requestedBuyerName ? (
        <p
          role="status"
          className="mt-6 rounded-lg border border-forest/15 bg-forest-soft px-3 py-2 text-sm text-ink"
        >
          Offer requested from {requestedBuyerName}. The buyer response is simulated.{" "}
          <Link href="/offers" className="font-semibold text-forest underline">
            View offers
          </Link>
        </p>
      ) : null}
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
          onClick={onRequestOffer}
          disabled={requesting || saving || stale || !selected || Boolean(requestedBuyerName)}
        >
          {requestedBuyerName
            ? "Offer requested ✓"
            : requesting
              ? "Requesting…"
              : selected
                ? `Request offer from ${selected.buyer.name}`
                : "Select a buyer"}
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={onSave}
          disabled={saving || requesting || stale}
        >
          {saving ? "Saving…" : "Save to the log"}
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={onDiscard}
          disabled={saving || requesting}
        >
          Discard estimate
        </button>
      </div>
      {requestedBuyerName ? (
        <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center">
          <p
            role="status"
            className="max-w-sm rounded-full bg-forest px-4 py-2 text-center text-sm font-semibold text-lime shadow-lg"
          >
            Offer requested ✓
          </p>
        </div>
      ) : null}
    </section>
  );
}
