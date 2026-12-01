import type { UpdateStatus } from "@/lib/device-info";
import { quoteMarket, type MarketQuote } from "@/lib/market";
import { conditionLabel } from "@/lib/types";

export type ValuationInput = {
  deviceType: string;
  brand: string;
  model: string;
  condition: string;
  quantity: number;
  /** Model year. Omitted years do not change the range. */
  year?: number | null;
  /** Where the model sits on Google's ChromeOS update list, when it is on it. */
  updateStatus?: UpdateStatus | null;
};

export type ValuationEstimate = {
  low: number;
  high: number;
  midpoint: number;
  summary: string;
  /** Present when the range came from the checked sales file. Absent for the fictional sample school. */
  market?: MarketQuote;
};

/** Swap this for a live pricing API without changing the form. */
export interface ValuationProvider {
  estimate(input: ValuationInput): Promise<ValuationEstimate>;
}

const BASE_USD: Record<string, number> = {
  Charger: 18,
  Laptop: 160,
  Tablet: 95,
  Phone: 80,
  Monitor: 55,
  Keyboard: 18,
  Other: 25,
};

const CONDITION_FACTOR: Record<string, number> = {
  working: 1,
  damaged: 0.42,
  parts_only: 0.2,
  unknown: 0.55,
};

export const KNOWN_BRANDS = [
  "Apple",
  "Dell",
  "HP",
  "Lenovo",
  "Samsung",
  "Google",
  "Acer",
  "Asus",
  "Microsoft",
] as const;

function brandFactor(brand: string): number {
  const value = brand.trim().toLowerCase();
  if (!value) return 1;
  if (value.includes("apple")) return 1.65;
  if (value.includes("microsoft") || value.includes("surface")) return 1.25;
  if (value.includes("samsung")) return 1.2;
  if (value.includes("google") || value.includes("pixel")) return 1.15;
  if (value.includes("lenovo") || value.includes("thinkpad")) return 1.08;
  if (value.includes("dell")) return 1.05;
  if (value.includes("hewlett") || /\bhp\b/.test(value)) return 1;
  if (value.includes("asus")) return 0.95;
  if (value.includes("acer")) return 0.9;
  return 1;
}

/** Calendar year the ranges were written against. */
const RANGE_YEAR = 2026;

export function yearFactor(year: number | null | undefined): number {
  if (year == null || !Number.isFinite(year)) return 1;
  const age = RANGE_YEAR - year;
  if (age <= 2) return 1.15;
  if (age <= 5) return 1;
  if (age <= 8) return 0.82;
  return 0.65;
}

function modelFactor(model: string): number {
  const value = model.trim().toLowerCase();
  if (!value) return 1;
  if (value.includes("macbook")) return 2.4;
  if (value.includes("ipad")) return 1.35;
  if (value.includes("thinkpad")) return 1.2;
  if (value.includes("chromebook")) return 0.55;
  if (/(pro|ultra)/.test(value)) return 1.15;
  return 1;
}

/**
 * Resale effect of Google's update cutoff. A Chromebook past its date no longer
 * gets security updates, so districts cannot redeploy it and most buyers take
 * it for parts. These are Recharge pricing rules, not market data.
 */
export function updateFactor(status: UpdateStatus | null | undefined): number {
  if (status === "ended") return 0.45;
  if (status === "ending-soon") return 0.75;
  return 1;
}

function updateNote(status: UpdateStatus | null | undefined): string {
  if (status === "ended") return " Google has ended updates for this model, so the range is cut for parts value.";
  if (status === "ending-soon") return " Google ends updates for this model within a year, so the range is lowered.";
  return "";
}

function dollars(value: number): number {
  return Math.max(0, Math.round(value));
}

function deviceNoun(deviceType: string, quantity: number): string {
  const noun = deviceType.trim().toLowerCase() || "device";
  return quantity === 1 ? noun : `${noun}s`;
}

export function mockEstimate(input: ValuationInput): ValuationEstimate {
  const quantity = Math.max(1, Math.round(input.quantity));
  const unit =
    (BASE_USD[input.deviceType] ?? BASE_USD.Other) *
    brandFactor(input.brand) *
    modelFactor(input.model) *
    yearFactor(input.year) *
    updateFactor(input.updateStatus) *
    (CONDITION_FACTOR[input.condition] ?? CONDITION_FACTOR.unknown);
  const midpoint = dollars(unit * quantity);
  const low = dollars(midpoint * 0.82);
  const high = Math.max(low, dollars(midpoint * 1.18));
  const brand = input.brand.trim();
  const model = input.model.trim();
  const name = [brand, model].filter(Boolean).join(" ");
  const condition = conditionLabel(input.condition).toLowerCase();
  const what = name
    ? `${condition} ${name} ${deviceNoun(input.deviceType, quantity)}`
    : `${condition} ${deviceNoun(input.deviceType, quantity)}`;

  return {
    low,
    high,
    midpoint,
    summary: `Demo range for ${quantity} ${what}${
      input.year ? ` from about ${input.year}` : ""
    }.${updateNote(input.updateStatus)} The price comes from device type, brand, model, year, update, and condition rules, not a live market feed.`,
  };
}

export const mockValuationProvider: ValuationProvider = {
  async estimate(input) {
    return mockEstimate(input);
  },
};

/** Dollar range from checked sales only. No formula fills a missing model. */
export function marketEstimate(input: ValuationInput, today?: string): ValuationEstimate {
  const market = quoteMarket(
    { brand: input.brand, model: input.model, condition: input.condition },
    today,
  );
  const quantity = Math.max(1, Math.round(input.quantity) || 1);
  if (market.median == null || market.low == null || market.high == null) {
    return {
      low: 0,
      high: 0,
      midpoint: 0,
      summary: "No completed sales on file for this model and condition. A dollar range is not shown.",
      market,
    };
  }
  const scale = (value: number) => Math.round(value * quantity * 100) / 100;
  return {
    low: scale(market.low),
    high: scale(market.high),
    midpoint: scale(market.median),
    summary: `Resale comps from ${market.resaleCount} completed sale${market.resaleCount === 1 ? "" : "s"} in the last ${market.windowDays} days. Price confidence is ${market.priceConfidence}. Not a buyer offer, and not certain.`,
    market,
  };
}

export async function estimateValue(
  input: ValuationInput,
  provider: ValuationProvider = mockValuationProvider,
): Promise<ValuationEstimate> {
  return provider.estimate(input);
}
