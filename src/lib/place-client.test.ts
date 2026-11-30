import { describe, expect, it } from "vitest";
import { directoryFromPayload } from "@/lib/place-client";
import { sampleDirectory } from "@/lib/places";

describe("directoryFromPayload", () => {
  it("uses the message for an unknown place without treating the body as a directory", () => {
    expect(() => directoryFromPayload({ error: "No place matched that ZIP or address." }, true)).toThrow(
      /No place matched/,
    );
  });

  it("returns a real directory", () => {
    const directory = sampleDirectory("Sample.");
    expect(directoryFromPayload(directory, true).source).toBe("sample");
  });
});
