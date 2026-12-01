import { describe, expect, it } from "vitest";
import { exampleCloset } from "@/lib/example-closet";
import { summarizeImpact } from "@/lib/impact";
import { SAMPLE_SCHOOL_NAME, buildSampleSchool } from "@/lib/sample-school";

describe("exampleCloset", () => {
  it("matches the sample school totals and leaves simulated payouts off the landing number", () => {
    const closet = exampleCloset();
    const sample = buildSampleSchool(new Date("2026-06-15T18:30:00.000Z"));
    const impact = summarizeImpact(sample.devices, sample.offers);

    expect(closet.name).toBe(SAMPLE_SCHOOL_NAME);
    expect(closet.deviceUnits).toBe(impact.deviceUnits);
    expect(closet.deviceUnits).toBeGreaterThan(0);
    expect(closet.estimatedDollars).toBe(impact.estimatedDollars);
    expect(closet.estimatedDollars).toBeGreaterThan(0);
    expect(closet.pounds).toBeCloseTo(impact.pounds, 6);
    expect(closet.co2eKg).toBeCloseTo(impact.co2eKg, 6);
    expect(impact.revenueDollars).toBe(0);
    expect(impact.paidDollars).toBe(0);
    expect(closet.deviceTypes.length).toBeGreaterThan(1);
  });
});
