import { describe, expect, it } from "vitest";
import { finishBatchTimer, minutesSavedAgainstSpreadsheet, startBatchTimer } from "@/lib/batch-timer";

function memory(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key) => data.get(key) ?? null,
    key: (index) => [...data.keys()][index] ?? null,
    removeItem: (key) => data.delete(key),
    setItem: (key, value) => data.set(key, value),
  };
}

describe("batch timer", () => {
  it("measures seconds from the first photo to the export", () => {
    const storage = memory();
    startBatchTimer(1_000, storage);
    startBatchTimer(5_000, storage);
    expect(finishBatchTimer(46_000, storage)).toBe(45);
    expect(finishBatchTimer(90_000, storage)).toBeNull();
  });

  it("compares that stopwatch with a 15 minute spreadsheet assumption", () => {
    expect(minutesSavedAgainstSpreadsheet(45)).toBe(14);
    expect(minutesSavedAgainstSpreadsheet(20 * 60)).toBe(0);
  });
});
