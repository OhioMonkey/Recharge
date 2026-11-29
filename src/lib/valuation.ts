import { conditionLabel } from "@/lib/types";

export type ValuationInput = {
  deviceType: string;
  brand: string;
  model: string;
  condition: string;
  quantity: number;
};

export type ValuationEstimate = {
  low: number;
  high: number;
  midpoint: number;
  summary: string;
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
    summary: `Demo range for ${quantity} ${what}. The price comes from device type, brand, model, and condition rules, not a live market feed.`,
  };
}

export const mockValuationProvider: ValuationProvider = {
  async estimate(input) {
    return mockEstimate(input);
  },
};

export async function estimateValue(
  input: ValuationInput,
  provider: ValuationProvider = mockValuationProvider,
): Promise<ValuationEstimate> {
  return provider.estimate(input);
}
