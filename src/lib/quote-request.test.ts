import { describe, expect, it } from "vitest";
import { quoteRequestText, textPdf } from "@/lib/quote-request";

describe("quoteRequestText", () => {
  it("describes the batch and never includes a serial number", () => {
    const text = quoteRequestText({
      schoolName: "Cedar Pine",
      shopName: "Central Computers",
      shopEmail: "shop@example.com",
      deviceType: "Laptop",
      brand: "Dell",
      model: "Chromebook 3100",
      condition: "working",
      quantity: 18,
      estimate: 1200,
      wiped: true,
      attestedBy: "Ada Lovelace",
      approvedBy: "Grace Hopper",
    });
    expect(text).toContain("Cedar Pine");
    expect(text).toContain("18 × Dell Chromebook 3100");
    expect(text).toContain("Ada Lovelace");
    expect(text).toContain("does not include serial numbers");
    expect(text.toLowerCase()).not.toContain("sn-");
    expect(text).not.toContain("serial number:");
  });
});

describe("textPdf", () => {
  it("builds a PDF that contains the attestation line", () => {
    const pdf = textPdf("District record", ["Wipe attestation: student accounts removed (Ada Lovelace)."]);
    expect(pdf.startsWith("%PDF-1.4")).toBe(true);
    expect(pdf).toContain("Ada Lovelace");
    expect(pdf).toContain("%%EOF");
  });
});
