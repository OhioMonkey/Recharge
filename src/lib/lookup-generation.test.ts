import { describe, expect, it } from "vitest";
import { takeLatest } from "@/lib/lookup-generation";

describe("takeLatest", () => {
  it("drops a saved-place restore that finishes after a newer search", () => {
    const restore = { generation: 1, value: "Menlo Park" };
    const newer = { generation: 2, value: "Oakland" };
    const latest = 2;
    expect(takeLatest(latest, restore)).toBeNull();
    expect(takeLatest(latest, newer)).toBe("Oakland");
  });
});
