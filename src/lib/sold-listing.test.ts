import { describe, expect, it } from "vitest";
import { parseSoldPage } from "@/lib/sold-listing";

const PAGE = `
<title>Dell Chromebook 3100 Working | NO charger | eBay</title>
This listing sold on Thu, Oct 22 at 1:02 PM.
Sold US $19.99
Condition: Used
Last updated on Oct 22, 2026 12:24:18 PDT
`;

describe("parseSoldPage", () => {
  it("keeps a US sold price when the sold day matches the update year", () => {
    expect(parseSoldPage(PAGE)).toEqual({
      priceUsd: 19.99,
      soldOn: "2026-10-22",
      condition: "working",
      title: "Dell Chromebook 3100 Working | NO charger",
    });
  });

  it("does not invent a year when the sold day and the update day differ", () => {
    const shifted = PAGE.replace("Last updated on Oct 22, 2026", "Last updated on Sep 17, 2026");
    expect(parseSoldPage(shifted)?.soldOn).toBeNull();
  });

  it("ignores a page that is not a completed sale", () => {
    expect(parseSoldPage("<title>Active</title> US $40.00")).toBeNull();
  });
});
