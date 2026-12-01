import { describe, expect, it } from "vitest";
import { CHROMEOS_DEVICES, findChromeOsDevice, formatUpdateMonth, updateStatus } from "@/lib/device-info";
import { mockEstimate } from "@/lib/valuation";

const DEC_2026 = new Date(2026, 11, 1);

describe("Google ChromeOS update list", () => {
  it("ships the parsed list", () => {
    expect(CHROMEOS_DEVICES.length).toBeGreaterThan(500);
    expect(CHROMEOS_DEVICES.every((device) => /^\d{4}-\d{2}$/.test(device.updatesUntil))).toBe(true);
  });

  it("matches the demo Chromebook exactly, not its 2-in-1 sibling", () => {
    const match = findChromeOsDevice("Dell", "Chromebook 3100", DEC_2026);
    expect(match?.product).toBe("Chromebook 3100");
    expect(match?.updatesUntil).toBe("2029-06");
    expect(match?.status).toBe("supported");
  });

  it("reads brand aliases and ignores case", () => {
    expect(findChromeOsDevice("hewlett-packard", "chromebook 11 g6 ee", DEC_2026)?.brand).toBe("HP");
  });

  it("does not guess from a bare 'Chromebook' or an unknown model", () => {
    expect(findChromeOsDevice("Dell", "Chromebook", DEC_2026)).toBeNull();
    expect(findChromeOsDevice("Dell", "Latitude 5420", DEC_2026)).toBeNull();
  });

  it("labels ended, ending-soon, and supported months", () => {
    expect(updateStatus("2026-06", DEC_2026).status).toBe("ended");
    expect(updateStatus("2027-06", DEC_2026)).toEqual({ status: "ending-soon", monthsLeft: 6 });
    expect(updateStatus("2029-06", DEC_2026).status).toBe("supported");
    expect(formatUpdateMonth("2029-06")).toBe("Jun 2029");
  });

  it("lowers the estimate once updates end", () => {
    const base = { deviceType: "Laptop", brand: "Dell", model: "Chromebook 3100", condition: "working", quantity: 1 };
    const supported = mockEstimate({ ...base, updateStatus: "supported" });
    const ended = mockEstimate({ ...base, updateStatus: "ended" });
    expect(ended.midpoint).toBeLessThan(supported.midpoint);
    expect(ended.summary).toMatch(/ended updates/);
  });
});
