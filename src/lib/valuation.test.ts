import { describe, expect, it } from "vitest";
import { netAfterFees, quoteMockBuyers } from "@/lib/buyers";
import { mockEstimate, type ValuationEstimate, type ValuationInput } from "@/lib/valuation";

function input(overrides: Partial<ValuationInput> = {}): ValuationInput {
  return {
    deviceType: "Laptop",
    brand: "Dell",
    model: "",
    condition: "working",
    quantity: 1,
    ...overrides,
  };
}

describe("mockEstimate", () => {
  it("prices a working Dell laptop from type, brand, and condition", () => {
    expect(mockEstimate(input())).toMatchObject({ low: 138, midpoint: 168, high: 198 });
  });

  it("raises the range for an Apple MacBook and names the lot in the summary", () => {
    const estimate = mockEstimate(
      input({ brand: "Apple", model: "MacBook Air", quantity: 2 }),
    );
    expect(estimate).toMatchObject({ low: 1039, midpoint: 1267, high: 1495 });
    expect(estimate.low).toBeLessThanOrEqual(estimate.midpoint);
    expect(estimate.midpoint).toBeLessThanOrEqual(estimate.high);
    expect(estimate.summary).toContain("2 working Apple MacBook Air laptops");
    expect(estimate.summary).toContain("not a live market feed");
  });

  it("uses the Other base price for an unknown or blank device type", () => {
    const unknown = mockEstimate(
      input({
        deviceType: "Smartboard",
        brand: "",
        model: "",
        condition: "unknown",
        quantity: 1,
      }),
    );
    expect(unknown).toMatchObject({ low: 11, midpoint: 14, high: 17 });
    expect(unknown.summary).toContain("1 unknown smartboard");

    const blank = mockEstimate(
      input({ deviceType: "  ", brand: "", model: "", condition: "unknown" }),
    );
    expect(blank).toMatchObject({ low: 11, midpoint: 14, high: 17 });
    expect(blank.summary).toContain("1 unknown device");
  });

  it("treats zero and negative quantities as a single device", () => {
    const one = mockEstimate(input({ deviceType: "Keyboard", brand: "", quantity: 1 }));
    expect(mockEstimate(input({ deviceType: "Keyboard", brand: "", quantity: 0 }))).toEqual(one);
    expect(mockEstimate(input({ deviceType: "Keyboard", brand: "", quantity: -4 }))).toEqual(one);
    expect(one).toMatchObject({ low: 15, midpoint: 18, high: 21 });
  });

  it("pays more for a recent year and less for an old one", () => {
    const recent = mockEstimate(input({ year: 2026 }));
    const older = mockEstimate(input({ year: 2014 }));
    const unstated = mockEstimate(input());
    expect(recent.midpoint).toBeGreaterThan(unstated.midpoint);
    expect(older.midpoint).toBeLessThan(unstated.midpoint);
    expect(recent.summary).toContain("2026");
    expect(unstated.summary).toContain("year");
  });

  it("discounts damaged phones and parts-only Chromebooks", () => {
    const working = mockEstimate(input({ deviceType: "Phone", brand: "Samsung" }));
    const damaged = mockEstimate(
      input({ deviceType: "Phone", brand: "Samsung", condition: "damaged" }),
    );
    expect(working.midpoint).toBe(96);
    expect(damaged.midpoint).toBe(40);
    expect(
      mockEstimate(
        input({ brand: "Acer", model: "Chromebook 3100", condition: "parts_only" }),
      ),
    ).toMatchObject({ low: 13, midpoint: 16, high: 19 });
  });
});

describe("quoteMockBuyers", () => {
  const estimate: ValuationEstimate = {
    low: 82,
    high: 118,
    midpoint: 100,
    summary: "test",
  };

  it("sorts sample buyers by distance and pays from condition", () => {
    const working = quoteMockBuyers(input(), estimate);
    expect(working.map((quote) => quote.buyer.id)).toEqual([
      "peninsula-refurb",
      "alma-parts",
      "campus-reuse",
      "bay-rescue",
      "shoreline",
    ]);
    expect(working.map((quote) => quote.distanceMiles)).toEqual([0.4, 1.7, 2, 3.1, 6.7]);
    expect(working.map((quote) => quote.payout)).toEqual([80, 48, 66, 74, 42]);

    const parts = quoteMockBuyers(input({ condition: "parts_only" }), estimate);
    expect(parts.find((quote) => quote.buyer.id === "alma-parts")?.payout).toBe(70);
    expect(parts.find((quote) => quote.buyer.id === "peninsula-refurb")?.payout).toBe(34);

    const none = quoteMockBuyers(input(), { ...estimate, midpoint: 0, low: 0, high: 0 });
    expect(none.every((quote) => quote.payout === 0)).toBe(true);
    expect(working.every((quote) => quote.netPayout === null)).toBe(true);
    expect(netAfterFees(100, 25, 10)).toBe(65);
    expect(netAfterFees(100, null, null)).toBeNull();
  });
});
