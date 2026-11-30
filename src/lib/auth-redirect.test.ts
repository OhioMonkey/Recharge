import { describe, expect, it } from "vitest";
import {
  PRODUCTION_ORIGIN,
  authCallbackUrl,
  authErrorMessage,
  isSixDigitCode,
  readAuthLink,
} from "@/lib/auth-redirect";

describe("auth callback url", () => {
  it("uses the production origin when a deployed build would otherwise email localhost", () => {
    expect(
      authCallbackUrl({
        currentOrigin: "http://localhost:3000",
        vercelEnv: "production",
      }),
    ).toBe(`${PRODUCTION_ORIGIN}/auth/callback`);
  });

  it("keeps localhost for a local dev session", () => {
    expect(authCallbackUrl({ currentOrigin: "http://localhost:3000", vercelEnv: "development" })).toBe(
      "http://localhost:3000/auth/callback",
    );
  });

  it("prefers the configured site url", () => {
    expect(
      authCallbackUrl({
        currentOrigin: "http://localhost:3000",
        siteUrl: "https://recharge-deskside.vercel.app/",
        vercelEnv: "production",
      }),
    ).toBe(`${PRODUCTION_ORIGIN}/auth/callback`);
  });
});

describe("auth link params", () => {
  it("reads a PKCE code and a token hash without mixing them up", () => {
    expect(readAuthLink("?code=abc&token_hash=hash&type=email")).toMatchObject({
      code: "abc",
      tokenHash: "hash",
      otpType: "email",
    });
  });

  it("reads an error from the hash when the link is rejected", () => {
    const params = readAuthLink("", "#error=access_denied&error_description=Invalid+link");
    expect(params.error).toBe("access_denied");
    expect(authErrorMessage(params.errorDescription ?? "")).toBe("Invalid link");
  });

  it("accepts only a 6-digit code", () => {
    expect(isSixDigitCode("123456")).toBe(true);
    expect(isSixDigitCode("12345")).toBe(false);
    expect(isSixDigitCode("1234567")).toBe(false);
  });

  it("explains a missing PKCE verifier", () => {
    expect(authErrorMessage("both auth code and code verifier should be non-empty")).toMatch(/6-digit code/);
  });
});
