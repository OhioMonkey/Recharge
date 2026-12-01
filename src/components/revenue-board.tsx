"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SampleSchoolActions } from "@/components/sample-school-actions";
import { btnPrimary, btnSecondary, card } from "@/components/ui";
import { listDevices } from "@/lib/devices";
import { formatCurrency } from "@/lib/format";
import { payoutBreakdown, type PayoutBreakdown } from "@/lib/impact";
import { listOffers, offerSource, offerStatusLabel } from "@/lib/offers";
import { SAMPLE_MODE_NOTE } from "@/lib/sample-mode";
import {
  SAMPLE_SCHOOL_NAME,
  containsSampleSchool,
  type SampleSchoolData,
} from "@/lib/sample-school";
import { OFFER_STATUSES, conditionLabel, type Device, type Offer, type OfferStatus } from "@/lib/types";

const STATUS_COPY: Record<OfferStatus, string> = {
  requested: "Demo request only. No listing has been asked to quote.",
  offered: "A simulated reply. This is not a quote the shop agreed to.",
  sent: "The quote request was sent. Waiting on the shop.",
  quoted: "The shop's price is recorded. It is not money received yet.",
  accepted: "Simulated accept. This payout is not money received.",
  picked_up: "Simulated pickup. Fees, if unknown, are not subtracted.",
  paid: "Simulated payment. It does not count as money received.",
};

function offerTitle(offer: Offer): string {
  const name = [offer.brand, offer.model].filter(Boolean).join(" ");
  return name ? `${offer.device_type} · ${name}` : offer.device_type;
}

export function RevenueBoard() {
  const source = offerSource();
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listDevices(), listOffers()])
      .then(([deviceRows, offerRows]) => {
        if (cancelled) return;
        setDevices(deviceRows);
        setOffers(offerRows);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setDevices([]);
        setOffers([]);
        setError(caught instanceof Error ? caught.message : "Could not load offers.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function applyStored(next: SampleSchoolData) {
    setDevices(next.devices);
    setOffers(next.offers);
    setError(null);
  }

  if (devices === null || offers === null) {
    return (
      <div className="mt-8 space-y-3" aria-busy="true">
        <p className="sr-only">Loading revenue</p>
        <div className={`${card} recharge-skeleton h-28`} />
        <div className={`${card} recharge-skeleton h-40`} />
      </div>
    );
  }

  const pipeline: PayoutBreakdown = payoutBreakdown(offers);
  const maxPayout = Math.max(pipeline.committed, pipeline.paid, pipeline.inMotion, 1);
  const sampleLoaded = containsSampleSchool(devices, offers);

  return (
    <div className="mt-8 space-y-8">
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-muted">
          {source === "supabase"
            ? "Money received is a real paid receipt. Simulated payouts stay out of that total."
            : sampleLoaded
              ? `${SAMPLE_MODE_NOTE} This breakdown uses fictional ${SAMPLE_SCHOOL_NAME} offers.`
              : `${SAMPLE_MODE_NOTE} Money received stays at zero until a real receipt is recorded. Demo payouts are separate.`}
        </p>
        {source === "local" && sampleLoaded ? (
          <SampleSchoolActions intent="clear" onDone={applyStored} />
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <section aria-labelledby="timeline-heading">
        <h2 id="timeline-heading" className="font-display text-3xl font-semibold tracking-tight text-ink">
          How an offer becomes revenue
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          The amounts below are demo payouts from simulated statuses. They are not quotes
          and they are not money received. Money received is recorded only from a real payment.
        </p>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {OFFER_STATUSES.map((status, index) => (
            <li key={status} className={`${card} min-w-0 p-4`}>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-lime text-sm font-semibold text-ink">
                {index + 1}
              </span>
              <h3 className="mt-3 font-semibold text-ink">{offerStatusLabel(status)}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{STATUS_COPY[status]}</p>
              <p className="mt-3 font-display text-2xl font-semibold tracking-tight text-forest tabular-nums">
                {formatCurrency(pipeline.payouts[status])}
              </p>
              <p className="text-sm text-muted">
                {pipeline.counts[status]} {pipeline.counts[status] === 1 ? "offer" : "offers"}
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="breakdown-heading" className={`${card} p-5 sm:p-6`}>
        <h2 id="breakdown-heading" className="font-display text-2xl font-semibold text-ink">
          Payout breakdown
        </h2>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div className="min-w-0">
            <dt className="text-sm text-muted">In motion</dt>
            <dd className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink tabular-nums">
              {formatCurrency(pipeline.inMotion)}
            </dd>
          </div>
          <div className="min-w-0 rounded-xl bg-forest px-4 py-3 text-white">
            <dt className="text-sm text-white/80">Money received</dt>
            <dd className="mt-1 font-display text-3xl font-semibold tracking-tight text-lime tabular-nums">
              {formatCurrency(offers.reduce((sum, offer) => sum + (offer.simulated === false && offer.status === "paid" ? offer.payout : 0), 0))}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-sm text-muted">Marked paid</dt>
            <dd className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink tabular-nums">
              {formatCurrency(pipeline.paid)}
            </dd>
          </div>
        </dl>
        <div className="mt-6 space-y-4">
          <Bar label="In motion" value={pipeline.inMotion} max={maxPayout} tone="moss" />
          <Bar label="Demo payouts, not received" value={pipeline.committed} max={maxPayout} tone="forest" />
          <Bar label="Marked paid" value={pipeline.paid} max={maxPayout} tone="lime" />
        </div>
      </section>

      {offers.length === 0 ? (
        <div className={`${card} px-6 py-10 text-center`}>
          <h2 className="font-display text-2xl font-semibold text-ink">No payouts yet</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Request an offer from a device, or load the fictional {SAMPLE_SCHOOL_NAME} closet.
            The five statuses above are the whole money trail.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/log" className={btnPrimary}>
              Snap a photo
            </Link>
            {source === "local" ? <SampleSchoolActions intent="load" onDone={applyStored} /> : null}
          </div>
        </div>
      ) : (
        <section aria-labelledby="offer-money-heading">
          <h2 id="offer-money-heading" className="font-display text-2xl font-semibold text-ink">
            Offers in this breakdown
          </h2>
          <ul className="mt-4 space-y-3">
            {offers.map((offer) => (
              <li key={offer.id} className={`${card} min-w-0 px-4 py-4`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{offerTitle(offer)}</p>
                    <p className="mt-1 text-sm text-muted">
                      {offer.quantity} · {conditionLabel(offer.condition)} · {offer.buyer_name}
                    </p>
                    <p className="mt-2 text-sm font-medium text-forest">{offerStatusLabel(offer.status)}</p>
                  </div>
                  <p className="shrink-0 font-display text-2xl font-semibold text-forest tabular-nums">
                    {formatCurrency(offer.payout)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Link href="/offers" prefetch className={btnSecondary}>
              Advance a status
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}

function Bar({
  label,
  value,
  max,
  tone,
}: {
  label: string;
  value: number;
  max: number;
  tone: "forest" | "moss" | "lime";
}) {
  const width = max > 0 && value > 0 ? Math.max(6, Math.round((value / max) * 100)) : 0;
  const fill =
    tone === "lime" ? "bg-lime ring-1 ring-inset ring-forest" : tone === "moss" ? "bg-moss" : "bg-forest";
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="text-ink">{label}</span>
        <span className="shrink-0 font-medium text-ink tabular-nums">{formatCurrency(value)}</span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
        <div className={`h-2 rounded-full ${fill}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}
