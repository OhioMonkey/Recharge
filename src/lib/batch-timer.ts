const START_KEY = "recharge.batchStartedAt";
const LAST_KEY = "recharge.lastBatchSeconds";

/** A planning assumption for typing the same fields into a spreadsheet. Not a study. */
export const SPREADSHEET_MINUTES = 15;

export function startBatchTimer(now = Date.now(), storage: Storage | null = browserStorage()) {
  if (!storage || storage.getItem(START_KEY)) return;
  storage.setItem(START_KEY, String(now));
}

export function finishBatchTimer(now = Date.now(), storage: Storage | null = browserStorage()): number | null {
  if (!storage) return null;
  const start = Number(storage.getItem(START_KEY));
  if (!Number.isFinite(start) || start <= 0) return null;
  const seconds = Math.max(1, Math.round((now - start) / 1000));
  storage.setItem(LAST_KEY, String(seconds));
  storage.removeItem(START_KEY);
  return seconds;
}

export function readLastBatchSeconds(storage: Storage | null = browserStorage()): number | null {
  if (!storage) return null;
  const seconds = Number(storage.getItem(LAST_KEY));
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

export function minutesSavedAgainstSpreadsheet(seconds: number): number {
  return Math.max(0, Math.round((SPREADSHEET_MINUTES * 60 - seconds) / 60));
}

function browserStorage(): Storage | null {
  if (typeof sessionStorage === "undefined") return null;
  return sessionStorage;
}
