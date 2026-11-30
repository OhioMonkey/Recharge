import { describe, expect, it } from "vitest";
import { createPacedQueue } from "@/lib/paced-queue";

describe("createPacedQueue", () => {
  it("does not let a second call start while the first is still running", async () => {
    const pace = createPacedQueue(0);
    let running = 0;
    let overlapped = false;

    const first = pace(async () => {
      running += 1;
      await new Promise((resolve) => setTimeout(resolve, 30));
      if (running > 1) overlapped = true;
      running -= 1;
    });
    const second = pace(async () => {
      running += 1;
      if (running > 1) overlapped = true;
      running -= 1;
    });

    await Promise.all([first, second]);
    expect(overlapped).toBe(false);
  });
});
