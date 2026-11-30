import { describe, expect, it } from "vitest";
import { ACCOUNT_SETUP_NOTE } from "@/lib/sample-mode";

describe("account setup note", () => {
  it("names the two public Supabase variables", () => {
    expect(ACCOUNT_SETUP_NOTE).toContain("NEXT_PUBLIC_SUPABASE_URL");
    expect(ACCOUNT_SETUP_NOTE).toContain("NEXT_PUBLIC_SUPABASE_ANON_KEY");
  });
});
