import { describe, expect, it } from "vitest";
import { modelMatches, percentile, priceConfidence, quoteMarket, type MarketCatalog } from "@/lib/market";

const catalog: MarketCatalog = {
  fetched_at: "2026-11-30",
  sales: [
    sale("a", 40, "2026-11-01"),
    sale("b", 60, "2026-10-01"),
    sale("c", 80, "2026-09-15"),
    sale("d", 100, "2026-09-02"),
    sale("old", 10, "2026-01-01"),
    { ...sale("buy", 25, "2026-11-02"), kind: "buyback", id: "buy" },
  ],
  weights: [
    {
      brand: "Dell",
      model: "Chromebook 3100",
      match: ["dell", "3100"],
      weight_lb: 2.85,
      spec_url: "https://example.com/spec",
      note: "Wi-Fi configuration.",
    },
  ],
};

function sale(id: string, price: number, observed: string) {
  return {
    id,
    kind: "resale" as const,
    brand: "Dell",
    model: "Chromebook 3100",
    match: ["dell", "3100"],
    device_type: "Laptop",
    condition: "working" as const,
    price_usd: price,
    observed_on: observed,
    source_name: "eBay",
    source_url: `https://www.ebay.com/itm/${id}`,
    title: "Dell Chromebook 3100",
  };
}

describe("market quotes", () => {
  it("uses the 25th, median, and 75th of sales inside 90 days", () => {
    const quote = quoteMarket({ brand: "Dell", model: "Chromebook 3100", condition: "working" }, "2026-11-30", catalog);
    expect(quote.resaleCount).toBe(4);
    expect(quote.low).toBe(55);
    expect(quote.median).toBe(70);
    expect(quote.high).toBe(85);
    expect(quote.buybacks).toHaveLength(1);
    expect(quote.weightLb).toBe(2.85);
    expect(quote.priceConfidence).toBe("medium");
  });

  it("drops a sale once it is older than 90 days", () => {
    const quote = quoteMarket({ brand: "Dell", model: "Chromebook 3100", condition: "working" }, "2027-02-01", catalog);
    expect(quote.resaleCount).toBe(0);
    expect(quote.buybacks).toHaveLength(0);
    expect(quote.median).toBeNull();
  });

  it("does not price an unknown condition from working sales", () => {
    const quote = quoteMarket({ brand: "Dell", model: "Chromebook 3100", condition: "unknown" }, "2026-11-30", catalog);
    expect(quote.resaleCount).toBe(0);
    expect(quote.median).toBeNull();
    expect(quote.weightLb).toBe(2.85);
  });

  it("does not match a different model or invent a price", () => {
    const quote = quoteMarket({ brand: "Dell", model: "Chromebook 3110", condition: "working" }, "2026-11-30", catalog);
    expect(quote.resaleCount).toBe(0);
    expect(quote.median).toBeNull();
    expect(quote.priceConfidence).toBe("none");
    expect(quote.weightLb).toBeNull();
  });

  it("does not treat one token as a match", () => {
    expect(modelMatches(["dell", "3100"], "Dell", "laptop")).toBe(false);
  });

  it("keeps a single sale as a point, with low confidence", () => {
    expect(percentile([19.99], 0.5)).toBe(19.99);
    expect(priceConfidence([19.99])).toBe("low");
  });
});
