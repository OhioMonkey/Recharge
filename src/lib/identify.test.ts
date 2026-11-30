import { describe, expect, it } from "vitest";
import { identifyFromPhoto } from "@/lib/identify";

describe("identifyFromPhoto", () => {
  it("reads a device from a descriptive file name", () => {
    const macbook = identifyFromPhoto("school-macbook-air.jpg");
    expect(macbook).toMatchObject({
      deviceType: "Laptop",
      brand: "Apple",
      model: "MacBook Air",
      condition: null,
      estimatedYear: null,
      confidence: null,
      source: "demo",
    });
    expect(macbook.message).toContain("school-macbook-air.jpg");

    expect(identifyFromPhoto("cracked-iphone.png")).toMatchObject({
      deviceType: "Phone",
      brand: "Apple",
      model: "iPhone 11",
      condition: "damaged",
      source: "demo",
    });

    expect(identifyFromPhoto("dead-usb-charger.jpg")).toMatchObject({
      deviceType: "Charger",
      brand: "Dell",
      model: "65W USB-C charger",
      condition: "parts_only",
    });

    expect(identifyFromPhoto("hp-monitor-working.jpg")).toMatchObject({
      deviceType: "Monitor",
      brand: "HP",
      model: "24mh",
      condition: "working",
    });
  });

  it("falls back to a labeled sample when the file name matches nothing", () => {
    const sample = identifyFromPhoto("IMG_1234.jpg");
    expect(sample).toMatchObject({
      deviceType: "Laptop",
      brand: "Dell",
      model: "Chromebook 3100",
      condition: null,
      confidence: null,
      source: "demo",
    });
    expect(sample.message).toContain("did not match a device");
    expect(identifyFromPhoto("")).toMatchObject({
      deviceType: "Laptop",
      model: "Chromebook 3100",
      source: "demo",
    });
  });
});
