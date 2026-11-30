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
      uncertain: false,
    });
    expect(macbook.message).toContain("school-macbook-air.jpg");
    expect(macbook.brand).not.toMatch(/dell/i);
    expect(macbook.model).not.toMatch(/chromebook/i);

    expect(identifyFromPhoto("cracked-iphone.png")).toMatchObject({
      deviceType: "Phone",
      brand: "Apple",
      model: "iPhone 11",
      condition: "damaged",
      source: "demo",
    });

    expect(identifyFromPhoto("dead-usb-charger.jpg")).toMatchObject({
      deviceType: "Charger",
      brand: "",
      model: "65W USB-C charger",
      condition: "parts_only",
      uncertain: false,
    });

    expect(identifyFromPhoto("hp-monitor-working.jpg")).toMatchObject({
      deviceType: "Monitor",
      brand: "HP",
      model: "",
      condition: "working",
      uncertain: false,
    });

    expect(identifyFromPhoto("laptop.jpg")).toMatchObject({
      deviceType: "Laptop",
      brand: "",
      model: "",
      uncertain: false,
    });
  });

  it("returns a labeled sample instead of inventing a device", () => {
    for (const fileName of ["IMG_1234.jpg", "IMG_4521.HEIC", "photo.jpg", ""]) {
      const sample = identifyFromPhoto(fileName);
      expect(sample).toMatchObject({
        deviceType: "Other",
        brand: "",
        model: "",
        condition: null,
        confidence: null,
        source: "demo",
        uncertain: true,
      });
      expect(sample.message).toContain("Sample estimate – AI identification unavailable");
      expect(sample.message.toLowerCase()).not.toContain("dell");
      expect(sample.message.toLowerCase()).not.toContain("chromebook");
      expect(`${sample.brand} ${sample.model}`.trim()).toBe("");
    }
  });
});
