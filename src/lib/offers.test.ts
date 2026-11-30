import { describe, expect, it } from "vitest";
import {
  isOfferStatus,
  nextOfferStatus,
  offerActionLabel,
  offerStatusLabel,
  publicOfferFields,
} from "@/lib/offers";
import { type NewOffer, type OfferStatus } from "@/lib/types";

describe("offer status transitions", () => {
  it("advances one step from requested through paid", () => {
    let status: OfferStatus = "requested";
    const seen: OfferStatus[] = [status];
    for (let guard = 0; guard < 6; guard += 1) {
      const next = nextOfferStatus(status);
      if (!next) break;
      status = next;
      seen.push(status);
    }
    expect(seen).toEqual(["requested", "offered", "accepted", "picked_up", "paid"]);
    expect(nextOfferStatus("paid")).toBeNull();
    expect(nextOfferStatus("requested")).not.toBe("paid");
    expect(nextOfferStatus("sent")).toBe("quoted");
    expect(nextOfferStatus("quoted")).toBe("accepted");
  });

  it("rejects statuses outside the chain and labels the known ones", () => {
    expect(isOfferStatus("picked_up")).toBe(true);
    expect(isOfferStatus("cancelled")).toBe(false);
    expect(isOfferStatus("picked up")).toBe(false);
    expect(isOfferStatus("")).toBe(false);
    expect(offerStatusLabel("picked_up")).toBe("Picked up");
    expect(offerStatusLabel("cancelled")).toBe("cancelled");
    expect(offerActionLabel("requested")).toBe("Simulate buyer response");
    expect(offerActionLabel("offered")).toBe("Simulate accept");
    expect(offerActionLabel("sent")).toBe("Record the shop's quote");
    expect(offerActionLabel("quoted")).toBe("Accept quote");
    expect(offerActionLabel("accepted")).toBe("Mark picked up");
    expect(offerActionLabel("picked_up")).toBe("Mark paid");
    expect(offerActionLabel("paid")).toBeNull();
  });

  it("strips a serial number before an offer can be shown to a buyer", () => {
    const offer = publicOfferFields({
      device_type: "Laptop",
      condition: "working",
      quantity: 1,
      buyer_id: "listing-1",
      buyer_name: "Central Computers",
      payout: 40,
      estimated_value: 80,
      serial_number: "SN-SECRET",
    } as NewOffer & { serial_number: string });
    expect(offer).not.toHaveProperty("serial_number");
    expect(JSON.stringify(offer)).not.toContain("SN-SECRET");
  });
});
