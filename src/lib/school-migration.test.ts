import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const sql = readFileSync(
  "supabase/migrations/20261130120000_school_columns_and_rls.sql",
  "utf8",
);

describe("school migration", () => {
  it("assigns existing device and offer rows to a school before the membership policies", () => {
    const assignDevices = sql.search(/update\s+public\.devices\s+set\s+school_id/i);
    const assignOffers = sql.search(/update\s+public\.offers\s+set\s+school_id/i);
    const hideDevices = sql.search(/create policy devices_school_select/i);

    expect(assignDevices).toBeGreaterThan(-1);
    expect(assignOffers).toBeGreaterThan(-1);
    expect(hideDevices).toBeGreaterThan(assignDevices);
    expect(hideDevices).toBeGreaterThan(assignOffers);
  });
});
