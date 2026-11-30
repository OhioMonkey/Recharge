import { describe, expect, it } from "vitest";
import { withSchoolId } from "@/lib/school";

describe("withSchoolId", () => {
  it("puts the member school on the insert", () => {
    expect(withSchoolId({ device_type: "Laptop" }, "school-1")).toEqual({
      device_type: "Laptop",
      school_id: "school-1",
    });
  });

  it("refuses an insert that has no school", () => {
    expect(() => withSchoolId({ device_type: "Laptop" }, "  ")).toThrow(/member of a school/);
  });
});
