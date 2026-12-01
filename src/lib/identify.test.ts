import { describe, expect, it } from "vitest";
import {
  GATEWAY_SETUP_NOTICE,
  applyIdentificationNotice,
  identificationFailureNotice,
  identificationBadge,
  identifyFromPhoto,
  isUncertainIdentification,
  SAMPLE_ESTIMATE_LABEL,
} from "@/lib/identify";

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
      expect(sample.message).toContain("Sample estimate (photo not read)");
      expect(sample.message.toLowerCase()).not.toContain("dell");
      expect(sample.message.toLowerCase()).not.toContain("chromebook");
      expect(`${sample.brand} ${sample.model}`.trim()).toBe("");
    }
  });

  it("explains a missing gateway credential without pretending the photo was read", () => {
    const noticed = applyIdentificationNotice(
      identifyFromPhoto("school-macbook-air.jpg"),
      identificationFailureNotice(
        new Error("The 'x-vercel-oidc-token' header is missing from the request."),
      ),
    );
    expect(noticed).toMatchObject({
      deviceType: "Laptop",
      brand: "Apple",
      source: "demo",
      uncertain: true,
      confidence: null,
    });
    expect(noticed.message.startsWith(SAMPLE_ESTIMATE_LABEL)).toBe(true);
    expect(noticed.message).not.toMatch(/AI_GATEWAY|credits|Vercel/);
    expect(noticed.message).toContain(GATEWAY_SETUP_NOTICE.slice(0, 40));
    expect(identificationFailureNotice(new Error("insufficient credits"))).toBe(GATEWAY_SETUP_NOTICE);
    expect(identificationFailureNotice(new Error("something else"))).toContain("could not be read");
  });

  it("badges filename guesses and low-confidence reads", () => {
    const named = identifyFromPhoto("school-macbook-air.jpg");
    expect(isUncertainIdentification(named)).toBe(true);
    expect(identificationBadge(named)).toBe("File name only");
    expect(
      identificationBadge({
        ...named,
        source: "model",
        uncertain: false,
        confidence: 0.42,
      }),
    ).toBe("Low confidence");
    expect(
      identificationBadge({
        ...named,
        source: "model",
        uncertain: false,
        confidence: 0.9,
      }),
    ).toBeNull();
  });
});
