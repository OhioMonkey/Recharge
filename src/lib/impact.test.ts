import { describe, expect, it } from "vitest";
import {
  co2eKg,
  cumulativeImpact,
  dispositionFor,
  measuredResults,
  summarizeImpact,
  unitWeightLbs,
  weightLbs,
} from "@/lib/impact";
import type { Device, Offer, OfferStatus } from "@/lib/types";

function device(overrides: Partial<Device> = {}): Device {
  return {
    id: "device-1",
    device_type: "Laptop",
    condition: "working",
    quantity: 1,
    estimated_value: 100,
    notes: null,
    created_at: "2026-04-02T15:00:00.000Z",
    ...overrides,
  };
}

function offer(status: OfferStatus, payout: number): Offer {
  return {
    id: status,
    device_id: null,
    device_type: "Laptop",
    brand: null,
    model: null,
    condition: "working",
    quantity: 1,
    buyer_id: "peninsula-refurb",
    buyer_name: "Peninsula Refurb",
    payout,
    estimated_value: payout,
    status,
    notes: null,
    created_at: "2026-04-02T15:00:00.000Z",
    updated_at: "2026-04-02T15:00:00.000Z",
  };
}

describe("device weight and CO2e", () => {
  it("uses published weights and falls back for an unknown type", () => {
    expect(unitWeightLbs("Laptop")).toBe(4.2);
    expect(unitWeightLbs("Projector")).toBe(2);
    expect(weightLbs("Laptop", 2)).toBeCloseTo(8.4);
    expect(weightLbs("Phone", 0)).toBe(0);
    expect(weightLbs("Monitor", -3)).toBe(0);
  });

  it("credits full CO2e for reuse and a share for recycling", () => {
    expect(dispositionFor("working")).toBe("reuse");
    expect(dispositionFor("damaged")).toBe("recycle");
    expect(dispositionFor("unknown")).toBe("recycle");
    expect(co2eKg("Laptop", "working", 1)).toBe(220);
    expect(co2eKg("Laptop", "damaged", 1)).toBeCloseTo(33);
    expect(co2eKg("Phone", "parts_only", 2)).toBeCloseTo(13.5);
    expect(co2eKg("Smartboard", "working", 1)).toBe(25);
    expect(co2eKg("Laptop", "working", 0)).toBe(0);
  });
});

describe("summarizeImpact", () => {
  it("returns zeros for empty lists", () => {
    expect(summarizeImpact([], [])).toEqual({
      pounds: 0,
      co2eKg: 0,
      reusedUnits: 0,
      recycledUnits: 0,
      estimatedDollars: 0,
      revenueDollars: 0,
      paidDollars: 0,
      deviceUnits: 0,
    });
  });

  it("totals weight, CO2e, and revenue from accepted offers onward", () => {
    const summary = summarizeImpact(
      [
        device({ quantity: 2, estimated_value: 300 }),
        device({
          id: "phone",
          device_type: "Phone",
          condition: "damaged",
          quantity: 1,
          estimated_value: 20,
        }),
      ],
      [
        offer("requested", 100),
        offer("offered", 50),
        offer("accepted", 80),
        offer("picked_up", 10),
        offer("paid", 40),
      ],
    );

    expect(summary.deviceUnits).toBe(3);
    expect(summary.reusedUnits).toBe(2);
    expect(summary.recycledUnits).toBe(1);
    expect(summary.pounds).toBeCloseTo(8.8);
    expect(summary.co2eKg).toBeCloseTo(446.75);
    expect(summary.estimatedDollars).toBe(320);
    expect(summary.revenueDollars).toBe(0);
    expect(summary.paidDollars).toBe(0);

    const received = summarizeImpact([], [{ ...offer("paid", 40), simulated: false }]);
    expect(received.revenueDollars).toBe(40);
    expect(received.paidDollars).toBe(40);
  });

  it("keeps verified reuse and net payout out of demo offers", () => {
    const devices = [device({ id: "real", pickup_fee: 10 })];
    const demo = measuredResults(devices, [offer("paid", 40)]);
    expect(demo).toEqual({ devicesLogged: 1, verifiedReuseUnits: 0, netPayout: 0 });
    const real = measuredResults(devices, [
      { ...offer("paid", 40), simulated: false, device_id: "real", condition: "working" },
    ]);
    expect(real.verifiedReuseUnits).toBe(1);
    expect(real.netPayout).toBe(30);
  });
});

describe("cumulativeImpact", () => {
  it("accumulates by day and skips timestamps that are not dates", () => {
    const points = cumulativeImpact([
      device({
        id: "later",
        created_at: "2026-04-03T08:00:00.000Z",
        device_type: "Monitor",
        quantity: 1,
        estimated_value: 40,
      }),
      device({ id: "phone", device_type: "Phone", quantity: 1, estimated_value: 10 }),
      device({ id: "laptop", estimated_value: 100 }),
      device({
        id: "bad",
        created_at: "not-a-date",
        estimated_value: 999,
      }),
    ]);

    expect(points.map((point) => point.isoDate)).toEqual(["2026-04-02", "2026-04-03"]);
    expect(points.map((point) => point.label)).toEqual(["Apr 2", "Apr 3"]);
    expect(points[0]?.pounds).toBeCloseTo(4.6);
    expect(points[1]?.pounds).toBeCloseTo(13.6);
    expect(points.map((point) => point.dollars)).toEqual([110, 150]);
    expect(cumulativeImpact([])).toEqual([]);
  });
});
