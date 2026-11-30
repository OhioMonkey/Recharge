import { describe, expect, it } from "vitest";
import { quoteBuyersAt, type PlaceOrigin } from "@/lib/buyers";
import { mockEstimate } from "@/lib/valuation";
import {
  buyerFromNominatim,
  buyerFromOverpass,
  classifyShop,
  directoryForOrigin,
  directoryMessage,
  nearestBuyers,
  sampleDirectory,
  type PlaceDirectory,
} from "@/lib/places";

const ORIGIN: PlaceOrigin = { label: "94025, Menlo Park", lat: 37.4538, lng: -122.1896 };

describe("classifyShop", () => {
  it("separates recyclers, repair shops, and computer shops", () => {
    expect(classifyShop({ amenity: "recycling", "recycling:computers": "yes" }, "eWaste depot")).toBe(
      "recycler",
    );
    expect(classifyShop({ craft: "electronics_repair" }, "Cell Phone Repair")).toBe("repair");
    expect(classifyShop({ shop: "computer" }, "Central Computers")).toBe("reseller");
    expect(classifyShop({ amenity: "recycling" }, "Park recycling")).toBeNull();
    expect(classifyShop({ shop: "computer", access: "private" }, "Staff machines")).toBe("reseller");
  });
});

describe("buyerFromOverpass", () => {
  it("keeps a named computer shop with its address and OpenStreetMap link", () => {
    const buyer = buyerFromOverpass(
      {
        type: "node",
        id: 2642087082,
        lat: 37.3796,
        lon: -122.1145,
        tags: {
          name: "Click Away",
          shop: "computer",
          "addr:housenumber": "357",
          "addr:street": "Main Street",
          "addr:city": "Los Altos",
          "addr:state": "CA",
          "addr:postcode": "94022",
          website: "https://clickaway.com",
          phone: "+1-650-949-0888",
        },
      },
      ORIGIN,
    );
    expect(buyer).toMatchObject({
      id: "osm-node-2642087082",
      name: "Click Away",
      kind: "reseller",
      city: "Los Altos",
      address: "357 Main Street, Los Altos, CA 94022",
      website: "https://clickaway.com/",
      mapUrl: "https://www.openstreetmap.org/node/2642087082",
      phone: "+1-650-949-0888",
      source: "openstreetmap",
    });
    expect(buyer && buyer.lat).toBeCloseTo(37.3796);
  });

  it("drops unnamed, private, and far-away places", () => {
    expect(
      buyerFromOverpass({ type: "node", id: 1, lat: 37.45, lon: -122.18, tags: { shop: "computer" } }, ORIGIN),
    ).toBeNull();
    expect(
      buyerFromOverpass(
        {
          type: "node",
          id: 2,
          lat: 37.45,
          lon: -122.18,
          tags: { name: "Back office", shop: "computer", access: "private" },
        },
        ORIGIN,
      ),
    ).toBeNull();
    expect(
      buyerFromOverpass(
        { type: "way", id: 3, center: { lat: 34.05, lon: -118.25 }, tags: { name: "LA Computers", shop: "computer" } },
        ORIGIN,
      ),
    ).toBeNull();
  });
});

describe("buyerFromNominatim", () => {
  it("reads a real geocoder hit into a shop", () => {
    const buyer = buyerFromNominatim(
      {
        osm_type: "node",
        osm_id: 3781718470,
        lat: "37.4529",
        lon: "-122.1817",
        category: "shop",
        type: "computer",
        name: "Cosmic Computer",
        display_name: "Cosmic Computer, 500, Santa Cruz Avenue, Menlo Park, California, 94025, United States",
        address: {
          house_number: "500",
          road: "Santa Cruz Avenue",
          city: "Menlo Park",
          state: "California",
          postcode: "94025",
        },
      },
      ORIGIN,
    );
    expect(buyer).toMatchObject({
      id: "osm-node-3781718470",
      name: "Cosmic Computer",
      kind: "reseller",
      city: "Menlo Park",
      address: "500 Santa Cruz Avenue, Menlo Park, California 94025",
      mapUrl: "https://www.openstreetmap.org/node/3781718470",
      source: "openstreetmap",
    });
  });
});

describe("directory results", () => {
  it("sorts by distance and labels the sample fallback", () => {
    const near = buyerFromOverpass(
      { type: "node", id: 10, lat: 37.46, lon: -122.18, tags: { name: "Near Shop", shop: "electronics" } },
      ORIGIN,
    );
    const far = buyerFromOverpass(
      { type: "node", id: 11, lat: 37.5, lon: -122.25, tags: { name: "Far Shop", craft: "electronics_repair" } },
      ORIGIN,
    );
    expect(near && far).toBeTruthy();
    expect(nearestBuyers([far!, near!, near!], ORIGIN).map((buyer) => buyer.name)).toEqual([
      "Near Shop",
      "Far Shop",
    ]);

    const sample = sampleDirectory();
    expect(sample.source).toBe("sample");
    expect(sample.message.toLowerCase()).toContain("fictional");
    expect(sample.buyers).toHaveLength(5);
    expect(sample.buyers.every((buyer) => buyer.source === "sample")).toBe(true);
    expect(directoryMessage(0, ORIGIN, "overpass")).toContain("No electronics recyclers");
    expect(directoryMessage(2, ORIGIN, "nominatim")).toContain("place search");
  });

  it("keeps the current search coordinates when a nearby result is cached", () => {
    const cached: PlaceDirectory = {
      source: "openstreetmap",
      provider: "nominatim",
      message: "1 real shop within 15 miles of First, from OpenStreetMap. Payouts are estimates, not live bids.",
      origin: { label: "First", lat: 37.45, lng: -122.18 },
      buyers: [
        {
          id: "osm-node-1",
          name: "Near Shop",
          kind: "reseller",
          city: "Menlo Park",
          lat: 37.46,
          lng: -122.18,
          workingShare: 0.5,
          partsShare: 0.3,
          source: "openstreetmap",
        },
      ],
    };
    const current = { label: "Second", lat: 37.454, lng: -122.184 };
    const next = directoryForOrigin(cached, current);
    expect(next.origin).toEqual(current);
    expect(next.origin.lat).not.toBe(cached.origin.lat);
    expect(next.message).toContain("Second");
    expect(next.buyers[0]?.name).toBe("Near Shop");
  });

  it("drops a cached shop that is outside 15 miles of the new search", () => {
    const cached: PlaceDirectory = {
      source: "openstreetmap",
      provider: "overpass",
      message: "1 real shop within 15 miles of First, from OpenStreetMap. Payouts are estimates, not live bids.",
      origin: { label: "First", lat: 37.45, lng: -122.18 },
      buyers: [
        {
          id: "osm-node-far",
          name: "Far Shop",
          kind: "reseller",
          city: "Farther",
          lat: 37.8,
          lng: -122.18,
          workingShare: 0.5,
          partsShare: 0.3,
          source: "openstreetmap",
        },
      ],
    };
    const next = directoryForOrigin(cached, { label: "Second", lat: 37.45, lng: -122.18 });
    expect(next.buyers).toHaveLength(0);
    expect(next.message).toContain("No electronics recyclers");
    expect(next.message).toContain("15 miles");
  });

  it("measures payout distance from the searched origin", () => {
    const buyer = buyerFromOverpass(
      { type: "node", id: 12, lat: ORIGIN.lat, lon: ORIGIN.lng, tags: { name: "Campus Fix", craft: "electronics_repair" } },
      ORIGIN,
    );
    expect(buyer).toBeTruthy();
    const quotes = quoteBuyersAt(
      [buyer!],
      ORIGIN,
      { deviceType: "Laptop", brand: "Dell", model: "", condition: "working", quantity: 1 },
      mockEstimate({ deviceType: "Laptop", brand: "Dell", model: "", condition: "working", quantity: 1 }),
    );
    expect(quotes[0]?.distanceMiles).toBe(0);
    expect(quotes[0]?.payout).toBeGreaterThan(0);
  });
});
