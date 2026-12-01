import catalog from "../../data/market/comps.json";

export const COMP_WINDOW_DAYS = 90;

export type PriceConfidence = "high" | "medium" | "low" | "none";

export type SaleRecord = {
  id: string;
  kind: "resale" | "buyback";
  brand: string;
  model: string;
  match: string[];
  device_type: string;
  condition: "working" | "damaged" | "parts_only";
  price_usd: number;
  observed_on: string;
  source_name: string;
  source_url: string;
  title: string;
};

export type WeightRecord = {
  brand: string;
  model: string;
  match: string[];
  weight_lb: number;
  spec_url: string;
  note: string;
};

export type MarketCatalog = {
  fetched_at: string;
  sales: SaleRecord[];
  weights: WeightRecord[];
};

export type MarketQuote = {
  fetchedAt: string;
  windowDays: number;
  resaleCount: number;
  low: number | null;
  median: number | null;
  high: number | null;
  priceConfidence: PriceConfidence;
  resale: SaleRecord[];
  buybacks: SaleRecord[];
  weightLb: number | null;
  weightUrl: string | null;
  weightNote: string | null;
};

const data = catalog as MarketCatalog;

export function marketCatalog(): MarketCatalog {
  return data;
}

export function normalizeModel(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function modelMatches(match: string[], brand: string, model: string): boolean {
  const haystack = normalizeModel(`${brand} ${model}`);
  if (!haystack || match.length === 0) return false;
  return match.every((token) => haystack.split(" ").includes(token.toLowerCase()));
}

export function percentile(sorted: number[], fraction: number): number {
  if (sorted.length === 0) throw new Error("No prices.");
  if (sorted.length === 1) return sorted[0];
  const index = (sorted.length - 1) * fraction;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower];
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (index - lower);
}

export function priceConfidence(prices: number[]): PriceConfidence {
  if (prices.length === 0) return "none";
  if (prices.length < 4) return "low";
  const sorted = [...prices].sort((a, b) => a - b);
  const mid = percentile(sorted, 0.5);
  const spread = mid === 0 ? 1 : (percentile(sorted, 0.75) - percentile(sorted, 0.25)) / mid;
  if (prices.length >= 8 && spread <= 0.35) return "high";
  if (spread <= 0.5) return "medium";
  return "low";
}

function withinWindow(observedOn: string, today: string, days: number): boolean {
  const end = Date.parse(`${today}T00:00:00Z`);
  const start = Date.parse(`${observedOn}T00:00:00Z`);
  if (!Number.isFinite(end) || !Number.isFinite(start)) return false;
  const age = (end - start) / 86_400_000;
  return age >= 0 && age <= days;
}

export function utcDay(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function quoteMarket(
  input: { brand: string; model: string; condition: string },
  today = utcDay(),
  catalogData: MarketCatalog = data,
): MarketQuote {
  const condition =
    input.condition === "working" || input.condition === "damaged" || input.condition === "parts_only"
      ? input.condition
      : null;
  const matched = condition
    ? catalogData.sales.filter(
        (sale) =>
          modelMatches(sale.match, input.brand, input.model) &&
          sale.condition === condition &&
          withinWindow(sale.observed_on, today, COMP_WINDOW_DAYS),
      )
    : [];
  const resale = matched.filter((sale) => sale.kind === "resale");
  const buybacks = matched.filter((sale) => sale.kind === "buyback");
  const prices = resale.map((sale) => sale.price_usd).sort((a, b) => a - b);
  const weight = catalogData.weights.find((item) => modelMatches(item.match, input.brand, input.model)) ?? null;
  return {
    fetchedAt: catalogData.fetched_at,
    windowDays: COMP_WINDOW_DAYS,
    resaleCount: resale.length,
    low: prices.length ? roundMoney(percentile(prices, 0.25)) : null,
    median: prices.length ? roundMoney(percentile(prices, 0.5)) : null,
    high: prices.length ? roundMoney(percentile(prices, 0.75)) : null,
    priceConfidence: priceConfidence(prices),
    resale,
    buybacks,
    weightLb: weight?.weight_lb ?? null,
    weightUrl: weight?.spec_url ?? null,
    weightNote: weight?.note ?? null,
  };
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
