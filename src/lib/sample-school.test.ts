import { describe, expect, it } from "vitest";
import { payoutBreakdown, summarizeImpact } from "@/lib/impact";
import {
  SAMPLE_SCHOOL_NAME,
  buildSampleSchool,
  containsSampleSchool,
  mergeSampleSchool,
  withoutSample,
} from "@/lib/sample-school";

const NOW = new Date("2026-06-15T18:30:00.000Z");

describe("buildSampleSchool", () => {
  it("seeds fictional devices and one offer in every status", () => {
    const { devices, offers } = buildSampleSchool(NOW);

    expect(devices).toHaveLength(6);
    expect(offers).toHaveLength(5);
    expect(offers.map((offer) => offer.status).sort()).toEqual(
      ["accepted", "offered", "paid", "picked_up", "requested"].sort(),
    );
    expect(new Set(devices.map((device) => device.created_at)).size).toBe(devices.length);

    for (const device of devices) {
      expect(device.id.startsWith("sample-")).toBe(true);
      expect(device.notes).toContain("Fictional sample");
      expect(device.notes).toContain(SAMPLE_SCHOOL_NAME);
      expect(device.serial_number).toBeNull();
      expect(device.estimated_value).toBeGreaterThan(0);
      expect(device.value_low).toBeLessThanOrEqual(device.estimated_value);
      expect(device.value_high).toBeGreaterThanOrEqual(device.estimated_value);
    }

    for (const offer of offers) {
      expect(offer.id.startsWith("sample-")).toBe(true);
      expect(offer.payout).toBeGreaterThan(0);
      expect(offer.notes).toContain(SAMPLE_SCHOOL_NAME);
      const device = devices.find((item) => item.id === offer.device_id);
      expect(device?.value_high).toBeGreaterThanOrEqual(offer.payout);
    }

    const impact = summarizeImpact(devices, offers);
    const pipeline = payoutBreakdown(offers);
    expect(pipeline.committed).toBeGreaterThan(0);
    expect(impact.revenueDollars).toBe(0);
    expect(impact.paidDollars).toBe(0);
    expect(pipeline.paid).toBeGreaterThan(0);
    expect(impact.pounds).toBeGreaterThan(100);
    expect(impact.reusedUnits).toBeGreaterThan(0);
    expect(impact.recycledUnits).toBeGreaterThan(0);
  });

  it("replaces an earlier sample and keeps a device the school logged", () => {
    const sample = buildSampleSchool(NOW);
    const own = { ...sample.devices[0], id: "user-1", notes: "Logged on campus" };
    const merged = mergeSampleSchool([own, { ...sample.devices[1] }], [...sample.offers], sample);

    expect(merged.devices.filter((device) => device.id === "user-1")).toHaveLength(1);
    expect(merged.devices.filter((device) => device.id === sample.devices[0].id)).toHaveLength(1);
    expect(containsSampleSchool(merged.devices, merged.offers)).toBe(true);

    const cleared = withoutSample(merged.devices, merged.offers);
    expect(cleared.devices.map((device) => device.id)).toEqual(["user-1"]);
    expect(cleared.offers).toHaveLength(0);
    expect(containsSampleSchool(cleared.devices, cleared.offers)).toBe(false);
  });
});
