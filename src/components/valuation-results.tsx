"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SchoolImpact } from "@/components/school-impact";
import { ShopSearch } from "@/components/shop-search";
import { btnGhost, btnPrimary, card } from "@/components/ui";
import type { BuyerQuote } from "@/lib/buyers";
import { formatCurrency, formatPounds, formatRange } from "@/lib/format";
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
  onShopQuotes,
  onRequestOffer,
  requesting,
  requestError,
  requestedBuyerName,
  deferFocus = false,
  wiped,
  onWiped,
  sameUnits,
  onSameUnits,
  saved,
  onReset,
  pickupFee = null,
  otherFee = null,
  liveAccount = false,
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
  onShopQuotes: (quotes: BuyerQuote[]) => void;
  onRequestOffer: () => void;
  requesting: boolean;
  requestError: string | null;
  requestedBuyerName: string | null;
  deferFocus?: boolean;
  wiped: boolean;
  onWiped: (value: boolean) => void;
  sameUnits: boolean;
  onSameUnits: (value: boolean) => void;
  saved: boolean;
  onReset: () => void;
  pickupFee?: number | null;
  otherFee?: number | null;
  liveAccount?: boolean;
}) {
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
          Updating the estimate from the details you changed.
        </p>
      ) : null}

      <div className="mt-8 border-t border-line pt-6">
        <SchoolImpact />
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-ink">Pick a shop</h3>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          These are listings, not quotes. A shop has not agreed to a price. The dollar
          amount is our estimate. Money received is recorded separately and does not
          include this number.
        </p>
        <div className="mt-4">
          <ShopSearch
            input={{
              deviceType,
              brand: "",
              model: "",
              condition,
              quantity,
            }}
            estimate={estimate}
            selectedId={selectedBuyerId}
            onSelect={onSelectBuyer}
            onQuotes={onShopQuotes}
            pickupFee={pickupFee}
            otherFee={otherFee}
          />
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
          Demo request saved for {requestedBuyerName}. No buyer has been contacted.
          <span className="mt-3 flex flex-wrap gap-3">
            <Link href="/dashboard" className={btnPrimary}>
              Next: see the impact →
            </Link>
            <Link href="/offers" className={btnGhost}>
              View offers
            </Link>
          </span>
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

      <div className="mt-6 space-y-3">
        <label className="flex items-start gap-3 text-sm leading-relaxed text-ink">
          <input
            id="wiped-attestation"
            type="checkbox"
            checked={wiped}
            onChange={(event) => onWiped(event.target.checked)}
            className="mt-1 h-4 w-4 accent-forest"
          />
          <span>
            <span className="font-semibold">Device wiped, student accounts removed.</span>{" "}
            Required before a demo request. Stored with the log and the offer.
          </span>
        </label>
        {quantity > 1 ? (
          <label className="flex items-start gap-3 text-sm leading-relaxed text-ink">
            <input
              id="uniform-lot"
              type="checkbox"
              checked={sameUnits}
              onChange={(event) => onSameUnits(event.target.checked)}
              className="mt-1 h-4 w-4 accent-forest"
            />
            <span>
              All {quantity} units are the same model and condition.
            </span>
          </label>
        ) : null}
        <p className="text-sm leading-relaxed text-muted">
          Simulate request does not ask the listing for a quote and does not record money received.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          className={btnPrimary}
          onClick={onRequestOffer}
          disabled={requesting || saving || stale || !selected || Boolean(requestedBuyerName)}
        >
          {requestedBuyerName
            ? "Demo request saved"
            : requesting
              ? "Saving the demo request…"
              : selected
                ? liveAccount
                  ? `Request quote from ${selected.buyer.name}`
                  : `Simulate request to ${selected.buyer.name}`
                : "Select a shop"}
        </button>
        <button
          type="button"
          className={btnGhost}
          onClick={onSave}
          disabled={saving || requesting || stale}
        >
          {saving ? "Saving…" : saved ? "Saved to the log" : "Save to the log"}
        </button>
        {saved ? (
          <p className="w-full text-sm text-ink" role="status">
            Saved to the log. You can still simulate a request from here. Saving again does not duplicate this device.
          </p>
        ) : null}
        <button
          type="button"
          className={btnGhost}
          onClick={onDiscard}
          disabled={saving || requesting}
        >
          Discard estimate
        </button>
        <button type="button" className={btnGhost} onClick={onReset} disabled={saving || requesting}>
          Log another
        </button>
      </div>
      {requestedBuyerName ? (
        <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center">
          <p
            role="status"
            className="max-w-sm rounded-full bg-forest px-4 py-2 text-center text-sm font-semibold text-lime shadow-lg"
          >
            Demo request saved
          </p>
        </div>
      ) : null}
    </section>
  );
}
