import { describe, expect, it } from "vitest";
import { devicesToCsv } from "@/lib/export-log";
import type { Device } from "@/lib/types";

const device: Device = {
  id: "1",
  device_type: "Laptop",
  condition: "working",
  quantity: 2,
  estimated_value: 100,
  notes: 'Cart "2"',
  created_at: "2026-01-01T00:00:00.000Z",
  brand: "Dell",
  model: "Chromebook",
  serial_number: null,
  asset_tag: "=CMD",
  estimated_year: 2019,
  value_low: 80,
  value_high: 120,
  wiped_attested: true,
  wiped_attested_at: "2026-11-30T20:00:00.000Z",
  wipe_attested_by: "Ada Lovelace",
  disposition_approved_by: "Grace Hopper",
  disposition_reference: "CERT-19",
  uniform_lot: true,
};

describe("devicesToCsv", () => {
  it("quotes fields and neutralizes a spreadsheet formula in the asset tag", () => {
    const csv = devicesToCsv([device]);
    expect(csv.split("\n")[0]).toContain("asset_tag");
    expect(csv).toContain('"Cart ""2"""');
    expect(csv).toContain("\"'=CMD\"");
    expect(csv).toContain("Dell");
    expect(csv).toContain("Ada Lovelace");
    expect(csv).toContain("Grace Hopper");
    expect(csv).toContain("CERT-19");
    expect(csv).toContain("2026-11-30T20:00:00.000Z");
    expect(csv).not.toContain(",=CMD");
  });
});
