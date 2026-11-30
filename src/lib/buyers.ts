import type { ValuationEstimate, ValuationInput } from "@/lib/valuation";

export type BuyerKind = "refurbisher" | "parts" | "repair" | "recycler" | "reseller";

export type BuyerSource = "openstreetmap" | "sample";

export type Buyer = {
  id: string;
  name: string;
  kind: BuyerKind;
  city: string;
  lat: number;
  lng: number;
  /** Share of the midpoint paid for a working device. */
  workingShare: number;
  /** Share of the midpoint paid for a parts-only device. */
  partsShare: number;
  /** Street address when a directory listed one. */
  address?: string;
  website?: string | null;
  /** OpenStreetMap object page, when the shop came from OSM. */
  mapUrl?: string | null;
  phone?: string | null;
  email?: string | null;
  source?: BuyerSource;
};

export type PlaceOrigin = {
  label: string;
  lat: number;
  lng: number;
  /** True for the fictional Menlo Park stand-in. */
  sample?: boolean;
};

export type BuyerQuote = {
  buyer: Buyer;
  distanceMiles: number;
  /** Gross estimate. A listing has not agreed to this number. */
  payout: number;
  /** Null when a pickup fee was not provided. */
  pickupFee: number | null;
  /** Null when other fees were not provided. */
  otherFee: number | null;
  /** Gross minus known fees. Null when no fee is known, so a net is not invented. */
  netPayout: number | null;
};

/** Distances are measured from this sample Menlo Park campus. */
export const SAMPLE_CAMPUS = {
  name: "Sample campus",
  city: "Menlo Park",
  lat: 37.4538,
  lng: -122.1896,
};

export const MOCK_BUYERS: Buyer[] = [
  {
    id: "peninsula-refurb",
    name: "Peninsula Refurb",
    kind: "refurbisher",
    city: "Menlo Park",
    lat: 37.4529,
    lng: -122.1817,
    workingShare: 0.8,
    partsShare: 0.34,
  },
  {
    id: "alma-parts",
    name: "Alma Parts Desk",
    kind: "parts",
    city: "Palo Alto",
    lat: 37.4449,
    lng: -122.1608,
    workingShare: 0.48,
    partsShare: 0.7,
  },
  {
    id: "bay-rescue",
    name: "Bay Device Rescue",
    kind: "refurbisher",
    city: "Redwood City",
    lat: 37.4861,
    lng: -122.2294,
    workingShare: 0.74,
    partsShare: 0.32,
  },
  {
    id: "campus-reuse",
    name: "Campus Tech Reuse",
    kind: "refurbisher",
    city: "Stanford",
    lat: 37.4295,
    lng: -122.1697,
    workingShare: 0.66,
    partsShare: 0.3,
  },
  {
    id: "shoreline",
    name: "Shoreline Electronics",
    kind: "parts",
    city: "Mountain View",
    lat: 37.4145,
    lng: -122.0772,
    workingShare: 0.42,
    partsShare: 0.64,
  },
];

/** Swap this for a buyer API that returns live shops and payouts. */
export interface BuyerProvider {
  quotes(
    input: ValuationInput,
    estimate: ValuationEstimate,
  ): Promise<BuyerQuote[]>;
}

export function distanceMiles(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number,
): number {
  const toRad = (degrees: number) => (degrees * Math.PI) / 180;
  const earthMiles = 3958.8;
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const lat1 = toRad(fromLat);
  const lat2 = toRad(toLat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return earthMiles * 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function payoutShare(buyer: Buyer, condition: string): number {
  if (condition === "parts_only") return buyer.partsShare;
  if (condition === "working") return buyer.workingShare;
  if (condition === "damaged") {
    return buyer.workingShare * 0.55 + buyer.partsShare * 0.45;
  }
  return (buyer.workingShare + buyer.partsShare) / 2;
}

export function netAfterFees(
  gross: number,
  pickupFee: number | null,
  otherFee: number | null,
): number | null {
  if (pickupFee == null && otherFee == null) return null;
  const pickup = pickupFee ?? 0;
  const other = otherFee ?? 0;
  if (pickup < 0 || other < 0) return null;
  return Math.max(0, gross - pickup - other);
}

export function quoteBuyersAt(
  buyers: Buyer[],
  origin: { lat: number; lng: number },
  input: ValuationInput,
  estimate: ValuationEstimate,
  fees: { pickupFee?: number | null; otherFee?: number | null } = {},
): BuyerQuote[] {
  const pickupFee = fees.pickupFee ?? null;
  const otherFee = fees.otherFee ?? null;
  return buyers
    .map((buyer) => {
      const miles = distanceMiles(origin.lat, origin.lng, buyer.lat, buyer.lng);
      const raw = Math.round(estimate.midpoint * payoutShare(buyer, input.condition));
      const payout =
        estimate.midpoint <= 0 ? 0 : Math.min(estimate.high, Math.max(1, raw));
      return {
        buyer,
        distanceMiles: Math.round(miles * 10) / 10,
        payout,
        pickupFee,
        otherFee,
        netPayout: netAfterFees(payout, pickupFee, otherFee),
      };
    })
    .sort(
      (a, b) =>
        a.distanceMiles - b.distanceMiles || a.buyer.name.localeCompare(b.buyer.name),
    );
}

export function quoteMockBuyers(
  input: ValuationInput,
  estimate: ValuationEstimate,
  fees: { pickupFee?: number | null; otherFee?: number | null } = {},
): BuyerQuote[] {
  return quoteBuyersAt(MOCK_BUYERS, SAMPLE_CAMPUS, input, estimate, fees);
}

export const mockBuyerProvider: BuyerProvider = {
  async quotes(input, estimate) {
    return quoteMockBuyers(input, estimate);
  },
};

export async function quoteBuyers(
  input: ValuationInput,
  estimate: ValuationEstimate,
  provider: BuyerProvider = mockBuyerProvider,
): Promise<BuyerQuote[]> {
  return provider.quotes(input, estimate);
}

export function buyerKindLabel(kind: BuyerKind): string {
  switch (kind) {
    case "refurbisher":
      return "Refurbisher";
    case "parts":
      return "Parts buyer";
    case "repair":
      return "Repair shop";
    case "recycler":
      return "Recycler";
    case "reseller":
      return "Computer shop";
  }
}

/** Demo payout shares for a shop that does not publish a bid. */
export function sharesForKind(kind: BuyerKind): {
  workingShare: number;
  partsShare: number;
} {
  switch (kind) {
    case "parts":
      return { workingShare: 0.45, partsShare: 0.68 };
    case "repair":
      return { workingShare: 0.7, partsShare: 0.4 };
    case "recycler":
      return { workingShare: 0.36, partsShare: 0.62 };
    case "reseller":
      return { workingShare: 0.58, partsShare: 0.34 };
    case "refurbisher":
      return { workingShare: 0.72, partsShare: 0.32 };
  }
}
