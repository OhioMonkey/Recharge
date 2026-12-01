"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { BuyerMap } from "@/components/buyer-map";
import { btnPrimary, btnSecondary, inputClass } from "@/components/ui";
import { buyerKindLabel, quoteBuyersAt, type BuyerQuote } from "@/lib/buyers";
import { formatCurrency, formatMiles } from "@/lib/format";
import { takeLatest } from "@/lib/lookup-generation";
import { fetchPlaceDirectory } from "@/lib/place-client";
import type { PlaceDirectory } from "@/lib/places";
import type { ValuationEstimate, ValuationInput } from "@/lib/valuation";

const STORAGE_KEY = "recharge.place";

/** Quick picks so a first-time visitor sees real shops in one tap. */
const EXAMPLE_PLACES = ["Menlo Park, CA 94025", "Austin, TX 78701", "Columbus, OH 43215"] as const;

type SavedPlace = {
  query: string;
  lat?: number;
  lng?: number;
};

function readSavedPlace(): SavedPlace | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const record = parsed as SavedPlace;
    if (typeof record.query !== "string") return null;
    return record;
  } catch {
    return null;
  }
}

function writeSavedPlace(place: SavedPlace) {
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(place));
}

export function ShopSearch({
  input,
  estimate,
  selectedId = null,
  onSelect,
  onQuotes,
  pickupFee = null,
  otherFee = null,
}: {
  input: ValuationInput;
  estimate: ValuationEstimate;
  selectedId?: string | null;
  onSelect?: (buyerId: string) => void;
  onQuotes?: (quotes: BuyerQuote[]) => void;
  pickupFee?: number | null;
  otherFee?: number | null;
}) {
  const [query, setQuery] = useState("");
  const [directory, setDirectory] = useState<PlaceDirectory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localSelected, setLocalSelected] = useState<string | null>(null);
  const lookupGeneration = useRef(0);
  const { deviceType, brand, model, condition, quantity } = input;
  const { low, midpoint, high, summary } = estimate;

  const quotes = useMemo(() => {
    const valuationInput: ValuationInput = { deviceType, brand, model, condition, quantity };
    const valuation: ValuationEstimate = { low, midpoint, high, summary };
    const fees = { pickupFee, otherFee };
    // Only real shops near a place the school chose. No place yet means no list.
    if (!directory || directory.buyers.length === 0) return [];
    return quoteBuyersAt(directory.buyers, directory.origin, valuationInput, valuation, fees);
  }, [directory, deviceType, brand, model, condition, quantity, low, midpoint, high, summary, pickupFee, otherFee]);

  useEffect(() => {
    onQuotes?.(quotes);
  }, [quotes, onQuotes]);

  useEffect(() => {
    const saved = readSavedPlace();
    const place =
      saved && saved.lat != null && saved.lng != null
        ? { lat: saved.lat, lng: saved.lng, query: saved.query }
        : saved?.query.trim()
          ? { query: saved.query }
          : null;
    if (!place) return;
    const generation = ++lookupGeneration.current;
    void (async () => {
      try {
        const next = await fetchPlaceDirectory(place);
        if (!takeLatest(lookupGeneration.current, { generation, value: next })) return;
        setQuery(place.query?.trim() || next.origin.label);
        setDirectory(next);
        writeSavedPlace({
          query: place.query?.trim() || next.origin.label,
          lat: place.lat ?? next.origin.lat,
          lng: place.lng ?? next.origin.lng,
        });
      } catch (caught) {
        if (lookupGeneration.current !== generation) return;
        setError(caught instanceof Error ? caught.message : "Could not look up shops.");
      }
    })();
  }, []);

  async function lookup(place: { query?: string; lat?: number; lng?: number }) {
    const generation = ++lookupGeneration.current;
    setLoading(true);
    setError(null);
    try {
      const next = await fetchPlaceDirectory(place);
      if (!takeLatest(lookupGeneration.current, { generation, value: next })) return;
      setDirectory(next);
      writeSavedPlace({
        query: place.query?.trim() || next.origin.label,
        lat: place.lat ?? next.origin.lat,
        lng: place.lng ?? next.origin.lng,
      });
    } catch (caught) {
      if (lookupGeneration.current !== generation) return;
      setError(caught instanceof Error ? caught.message : "Could not look up shops.");
    } finally {
      if (lookupGeneration.current === generation) setLoading(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setError("Enter a school ZIP or address.");
      return;
    }
    void lookup({ query: trimmed });
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError("This browser cannot share a location. Enter a ZIP instead.");
      return;
    }
    setLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setQuery("Your location");
        void lookup({ query: "Your location", lat, lng });
      },
      () => {
        setLoading(false);
        setError("Location permission was denied. Enter a school ZIP or address instead.");
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 },
    );
  }

  const activeId = selectedId ?? localSelected;
  const choose = onSelect ?? setLocalSelected;
  const best = quotes.reduce((max, quote) => Math.max(max, quote.payout), 0);
  const mapLabel = directory ? `Map of shops near ${directory.origin.label}` : "Map";
  const statusText = loading
    ? "Searching OpenStreetMap for repair shops, recyclers, and computer stores…"
    : directory
      ? directory.message
      : "Choose where the devices are. Recharge lists real repair shops, recyclers, and computer stores within 15 miles.";

  return (
    <div>
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label htmlFor="school-place" className="text-sm font-medium text-ink">
            School ZIP or address
          </label>
          <input
            id="school-place"
            name="school-place"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoComplete="postal-code"
            placeholder="94025 or 123 School St"
            className={inputClass(Boolean(error))}
            aria-describedby="school-place-hint"
          />
        </div>
        <button type="submit" className={btnPrimary} disabled={loading}>
          {loading ? "Looking up shops…" : "Find shops"}
        </button>
        <button type="button" className={btnSecondary} onClick={useMyLocation} disabled={loading}>
          Use my location
        </button>
      </form>
      <p id="school-place-hint" className="mt-2 text-sm leading-relaxed text-muted">
        Names, addresses, and distances come from OpenStreetMap. A listing is not a quote, and the dollar amount is an estimate.
      </p>
      {!directory && !loading ? (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          <span>Try:</span>
          {EXAMPLE_PLACES.map((place) => (
            <button
              key={place}
              type="button"
              onClick={() => {
                setQuery(place);
                void lookup({ query: place });
              }}
              className="inline-flex min-h-11 items-center rounded-full bg-card px-3 font-semibold text-forest ring-1 ring-line hover:bg-forest-soft"
            >
              {place}
            </button>
          ))}
        </p>
      ) : null}
      <p role="status" className="mt-2 text-sm leading-relaxed text-ink">
        {statusText}
      </p>
      {error ? (
        <p role="alert" className="mt-2 text-sm font-medium text-danger">
          {error}
        </p>
      ) : null}
      {directory?.source === "sample" ? (
        <p className="mt-2 text-sm font-medium text-moss">Sample listings, not shops that agreed to quote.</p>
      ) : directory ? (
        <p className="mt-2 text-sm text-muted">
          Listings from OpenStreetMap. None of these shops has agreed to a price. © OpenStreetMap contributors.
        </p>
      ) : null}

      {directory ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-5">
          <div
            className="h-72 overflow-hidden rounded-2xl border border-line sm:h-96 lg:col-span-3"
            role="region"
            aria-label={mapLabel}
          >
            <BuyerMap offers={quotes} selectedId={activeId} onSelect={choose} origin={directory.origin} />
          </div>
          {quotes.length === 0 ? (
            <p className="text-sm leading-relaxed text-muted lg:col-span-2">
              Nothing matched within 15 miles of {directory.origin.label}. Try a nearby city, or check the ZIP.
            </p>
          ) : (
            <ol className="space-y-2 lg:col-span-2">
              {quotes.map((quote) => {
                const highest = quote.payout === best && quotes.length > 1;
                const selectedRow = quote.buyer.id === activeId;
                return (
                  <li
                    key={quote.buyer.id}
                    className={`rounded-xl border px-3 py-3 ${
                      selectedRow ? "border-forest bg-forest-soft" : "border-line bg-paper"
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={selectedRow}
                      onClick={() => choose(quote.buyer.id)}
                      className="w-full text-left"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">{quote.buyer.name}</p>
                          <p className="mt-1 inline-flex rounded-full bg-paper px-2 py-0.5 text-xs font-semibold text-ink ring-1 ring-line">
                            {quote.buyer.source === "sample" ? "Sample listing" : "Listing"}
                          </p>
                          <p className="mt-1 text-sm text-muted">
                            {buyerKindLabel(quote.buyer.kind)} · {quote.buyer.city} ·{" "}
                            {formatMiles(quote.distanceMiles)}
                          </p>
                          {quote.buyer.address ? (
                            <p className="mt-0.5 text-sm text-muted">{quote.buyer.address}</p>
                        ) : null}
                      </div>
                      <p className="shrink-0 text-right">
                        <span className="block text-xs font-semibold tracking-wide text-muted uppercase">Estimate</span>
                        <span className="font-semibold text-forest tabular-nums">{formatCurrency(quote.payout)}</span>
                      </p>
                    </div>
                  </button>
                  {quote.buyer.website || quote.buyer.mapUrl || quote.buyer.phone ? (
                    <p className="mt-2 flex flex-wrap gap-x-3 text-sm">
                      {quote.buyer.website ? (
                        <a
                          href={quote.buyer.website}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-forest underline"
                        >
                          Website
                        </a>
                      ) : null}
                      {quote.buyer.mapUrl ? (
                        <a
                          href={quote.buyer.mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-forest underline"
                        >
                          OpenStreetMap
                        </a>
                      ) : null}
                      {quote.buyer.phone ? (
                        <a href={`tel:${quote.buyer.phone.replace(/[^\d+]/g, "")}`} className="font-semibold text-forest underline">
                          {quote.buyer.phone}
                        </a>
                      ) : null}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm text-muted">
                  {quote.netPayout == null
                    ? "Fees unknown. Net payout is not shown."
                    : `Net after fees ${formatCurrency(quote.netPayout)}${
                        quote.pickupFee != null ? ` · pickup ${formatCurrency(quote.pickupFee)}` : ""
                      }${quote.otherFee != null ? ` · other ${formatCurrency(quote.otherFee)}` : ""}`}
                </p>
                  {highest ? (
                    <p className="mt-2 inline-flex rounded-full bg-lime px-2 py-0.5 text-xs font-semibold text-ink">
                      Highest estimate
                    </p>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </div>
      ) : null}
    </div>
  );
}
