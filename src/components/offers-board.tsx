"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { SampleSchoolActions } from "@/components/sample-school-actions";
import { btnPrimary, btnSecondary, card, focusRing } from "@/components/ui";
import { formatCurrency, formatWhen } from "@/lib/format";
import { advanceOffer, listOffers, nextOfferStatus, offerActionLabel, offerSource, offerStatusLabel, setOfferQuote } from "@/lib/offers";
import { SAMPLE_MODE_NOTE } from "@/lib/sample-mode";
import { SAMPLE_SCHOOL_NAME, containsSampleSchool, type SampleSchoolData } from "@/lib/sample-school";
import { conditionLabel, type Offer } from "@/lib/types";

function badgeClass(status: Offer["status"]): string {
  switch (status) {
    case "offered":
      return "bg-forest-soft text-forest";
    case "accepted":
      return "bg-lime text-ink";
    case "picked_up":
      return "bg-moss text-white";
    case "paid":
      return "bg-forest text-lime";
    default:
      return "bg-paper text-ink ring-1 ring-line";
  }
}

function offerTitle(offer: Offer): string {
  const name = [offer.brand, offer.model].filter(Boolean).join(" ");
  return name ? `${offer.device_type} · ${name}` : offer.device_type;
}

export function OffersBoard() {
  const notice = useSearchParams().get("notice");
  const showUnsentNotice = notice === "unsent" || notice === "sent";
  const source = offerSource();
  const [offers, setOffers] = useState<Offer[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [quoteAmount, setQuoteAmount] = useState("");

  function applyStored(next: SampleSchoolData) {
    setOffers(next.offers);
    setError(null);
  }

  useEffect(() => {
    let cancelled = false;
    listOffers()
      .then((rows) => {
        if (!cancelled) setOffers(rows);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setOffers([]);
        setError(caught instanceof Error ? caught.message : "Could not load offers.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function advance(id: string) {
    const previous = offers?.find((offer) => offer.id === id);
    if (!previous) return;
    const next = nextOfferStatus(previous.status);
    if (!next) return;
    const optimistic: Offer = {
      ...previous,
      status: next,
      updated_at: new Date().toISOString(),
    };
    setOffers((current) => (current ?? []).map((offer) => (offer.id === id ? optimistic : offer)));
    setPendingId(id);
    setError(null);
    try {
      const updated = await advanceOffer(id);
      setOffers((current) => (current ?? []).map((offer) => (offer.id === id ? updated : offer)));
    } catch (caught) {
      setOffers((current) => (current ?? []).map((offer) => (offer.id === id ? previous : offer)));
      setError(caught instanceof Error ? caught.message : "Could not update that offer.");
    } finally {
      setPendingId(null);
    }
  }

  if (offers === null) {
    return (
      <div className="mt-8 space-y-3" aria-busy="true">
        <p className="sr-only">Loading offers</p>
        {[0, 1].map((item) => (
          <div key={item} className={`${card} recharge-skeleton h-28`} />
        ))}
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-4">
      {showUnsentNotice ? (
        <section className={`${card} border-lime bg-lime/40 px-5 py-4`} aria-labelledby="unsent-heading">
          <p className="text-xs font-semibold tracking-[0.14em] text-moss uppercase">Demo request</p>
          <h2 id="unsent-heading" className="mt-1 font-display text-2xl font-semibold text-ink">
            {notice === "sent" ? "Quote request is ready to send" : "No buyer has been contacted yet"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink">
            {notice === "sent"
              ? "A PDF of the batch was downloaded, without serial numbers. If the listing has an email, your mail app opened with that summary. Record the shop's quote when they reply. Only a paid amount you enter counts as money received."
              : "Recharge saved this practice request. Nothing was sent to a shop. The buttons below are simulated. Demo payouts are not quotes and are not money received."}
          </p>
          <Link href="/dashboard" className={`${btnPrimary} mt-4`}>
            Next: see the impact →
          </Link>
        </section>
      ) : null}
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-muted">
          {source === "supabase"
            ? "Offers are saved in Supabase. Buyer replies on this page are simulated."
            : containsSampleSchool([], offers)
              ? `${SAMPLE_MODE_NOTE} Buyer replies are simulated. These offers are fictional ${SAMPLE_SCHOOL_NAME} data.`
              : `${SAMPLE_MODE_NOTE} Buyer replies are simulated.`}{" "}
          Accepted, picked up, and paid amounts are demo payouts. They are not quotes and they are not money received.
        </p>
        {source === "local" && containsSampleSchool([], offers) ? (
          <SampleSchoolActions intent="clear" onDone={applyStored} />
        ) : null}
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      {offers.length === 0 && !error ? (
        <div className={`${card} px-6 py-14 text-center`}>
          <div className="mx-auto w-fit">
            <Logo wordmark={false} decorative markSize={48} />
          </div>
          <h2 className="mt-5 font-display text-2xl font-semibold text-ink">No offers yet</h2>
          <p className="mx-auto mt-2 max-w-md text-muted">
            Snap a device, pick a buyer, and request an offer. The status starts
            at requested. You can walk it through to paid.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/log" className={btnPrimary}>
              Snap a photo
            </Link>
            {source === "local" ? (
              <SampleSchoolActions intent="load" onDone={applyStored} />
            ) : null}
          </div>
          {source === "local" ? (
            <p className="mx-auto mt-3 max-w-md text-sm text-muted">
              Loads fictional offers across every status for {SAMPLE_SCHOOL_NAME}. Stored only in this browser.
            </p>
          ) : null}
        </div>
      ) : null}

      {offers.length > 0 ? (
        <ul className="space-y-3">
          {offers.map((offer) => {
            const action = offerActionLabel(offer.status);
            const busy = pendingId === offer.id;
            return (
              <li key={offer.id} className={`${card} px-5 py-4`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{offerTitle(offer)}</p>
                    <p className="mt-1 text-sm text-muted">
                      {offer.quantity} · {conditionLabel(offer.condition)} · {offer.buyer_name}
                    </p>
                  </div>
                  <p className="font-display text-2xl font-semibold tracking-tight text-forest tabular-nums">
                    {formatCurrency(offer.payout)}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`recharge-press inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${badgeClass(offer.status)}`}
                    >
                      {offerStatusLabel(offer.status)}
                    </span>
                    {offer.simulated !== false ? (
                      <span className="inline-flex rounded-full bg-lime px-2.5 py-1 text-xs font-semibold text-ink">
                        Simulated
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-forest px-2.5 py-1 text-xs font-semibold text-lime">
                        Live
                      </span>
                    )}
                    <time dateTime={offer.updated_at} className="text-sm text-muted">
                      Updated {formatWhen(offer.updated_at)}
                    </time>
                  </div>
                  {offer.status === "sent" && offer.simulated === false ? (
                    <form
                      className="flex flex-wrap items-center gap-2"
                      onSubmit={(event) => {
                        event.preventDefault();
                        const amount = Number(quoteAmount);
                        if (!Number.isFinite(amount) || amount < 0) {
                          setError("Enter the amount the shop quoted.");
                          return;
                        }
                        setPendingId(offer.id);
                        void setOfferQuote(offer.id, amount)
                          .then((updated) => {
                            setOffers((current) => (current ?? []).map((item) => (item.id === offer.id ? updated : item)));
                            setQuoteAmount("");
                          })
                          .catch((caught: unknown) => {
                            setError(caught instanceof Error ? caught.message : "Could not save that quote.");
                          })
                          .finally(() => setPendingId(null));
                      }}
                    >
                      <label className="text-sm text-ink" htmlFor={`quote-${offer.id}`}>
                        Shop quote
                      </label>
                      <input
                        id={`quote-${offer.id}`}
                        inputMode="decimal"
                        value={quoteAmount}
                        onChange={(event) => setQuoteAmount(event.target.value)}
                        className={`min-h-11 w-28 rounded-lg border border-line bg-card px-3 text-sm ${focusRing}`}
                      />
                      <button type="submit" className={btnSecondary} disabled={busy}>
                        {busy ? "Saving…" : "Save quote"}
                      </button>
                    </form>
                  ) : action ? (
                    <button
                      type="button"
                      className={btnSecondary}
                      onClick={() => void advance(offer.id)}
                      disabled={busy}
                    >
                      {busy ? "Updating…" : offer.simulated !== false ? `Simulated · ${action}` : action}
                    </button>
                  ) : (
                    <p className="text-sm text-muted">
                      {offer.simulated === false
                        ? "Paid. This amount counts as money received."
                        : "Paid in the demo. This payout is not money received."}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
