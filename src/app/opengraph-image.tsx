import { ImageResponse } from "next/og";
import { exampleCloset } from "@/lib/example-closet";
import { formatCurrency } from "@/lib/format";

export const alt = "Recharge: turn your school's old devices into money, not e-waste";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const dollars = formatCurrency(exampleCloset().estimatedDollars);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "linear-gradient(160deg, #f3f6f1 0%, #e9f7c4 100%)",
          color: "#121816",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              background: "#0f5c3d",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ width: 26, height: 26, borderRadius: 13, background: "#d6f26a" }} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>Recharge</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 800, color: "#0f5c3d", lineHeight: 1 }}>{dollars}</div>
          <div style={{ fontSize: 72, fontWeight: 800, lineHeight: 1.05 }}>is still in the closet.</div>
        </div>
        <div style={{ fontSize: 30, color: "#3d4a44" }}>
          Photograph retired school devices, record the wipe, and sell them to nearby refurbishers.
        </div>
      </div>
    ),
    size,
  );
}
