"use client";

import { useSyncExternalStore } from "react";
import { readLastBatchSeconds } from "@/lib/batch-timer";

function subscribe(): () => void {
  return () => {};
}

/** The last photo-to-export time. The server snapshot is empty so a reload does not mismatch. */
export function useLastBatchSeconds(): number | null {
  return useSyncExternalStore(subscribe, readLastBatchSeconds, () => null);
}
