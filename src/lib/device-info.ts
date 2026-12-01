import aue from "@/data/chromeos-aue.json";

/** One row of Google's ChromeOS Auto Update policy list. */
export type ChromeOsDevice = {
  brand: string;
  product: string;
  /** "YYYY-MM": the last month Google ships automatic updates. */
  updatesUntil: string;
};

export type UpdateStatus = "ended" | "ending-soon" | "supported";

export type ChromeOsMatch = ChromeOsDevice & {
  status: UpdateStatus;
  /** Whole months from `today` to the end month. Negative once updates ended. */
  monthsLeft: number;
  /** Other products that matched just as well, so the school can pick the exact one. */
  alternatives: ChromeOsDevice[];
};

export const AUE_SOURCE: string = aue.source;
export const AUE_RETRIEVED: string = aue.retrieved;
export const CHROMEOS_DEVICES: readonly ChromeOsDevice[] = aue.devices;

const GENERIC = new Set(["chromebook", "chromebox", "chromebase", "the", "and", "-", "/"]);

const BRAND_ALIASES: Record<string, string> = {
  hewlett: "hp",
  "hewlett-packard": "hp",
  "hp inc": "hp",
  thinkpad: "lenovo",
  galaxy: "samsung",
  pixel: "google",
};

function tokens(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[(),]/g, " ")
    .split(/\s+/)
    .filter((token) => token && !GENERIC.has(token));
}

function normalBrand(brand: string): string {
  const value = brand.trim().toLowerCase();
  return BRAND_ALIASES[value] ?? value;
}

function monthIndex(yyyyMm: string): number {
  const [year, month] = yyyyMm.split("-").map(Number);
  return year * 12 + (month - 1);
}

export function updateStatus(updatesUntil: string, today = new Date()): { status: UpdateStatus; monthsLeft: number } {
  const monthsLeft = monthIndex(updatesUntil) - (today.getFullYear() * 12 + today.getMonth());
  if (monthsLeft < 0) return { status: "ended", monthsLeft };
  if (monthsLeft < 12) return { status: "ending-soon", monthsLeft };
  return { status: "supported", monthsLeft };
}

/**
 * Finds a model on Google's list. Every meaningful word the school typed must
 * appear in the product name, and the shortest product wins, so "Chromebook
 * 3100" matches "Chromebook 3100" rather than "Chromebook 3100 2-in-1".
 * Returns null for a bare "Chromebook" or anything not on the list.
 */
export function findChromeOsDevice(brand: string, model: string, today = new Date()): ChromeOsMatch | null {
  const wanted = tokens(model);
  if (wanted.length === 0) return null;
  const brandKey = normalBrand(brand);
  const pool = brandKey
    ? CHROMEOS_DEVICES.filter((device) => normalBrand(device.brand) === brandKey)
    : CHROMEOS_DEVICES;

  const scored = pool
    .map((device) => {
      const have = tokens(device.product);
      if (!wanted.every((token) => have.includes(token))) return null;
      return { device, extra: have.length - wanted.length };
    })
    .filter((row): row is { device: ChromeOsDevice; extra: number } => row !== null)
    .sort((a, b) => a.extra - b.extra || a.device.product.localeCompare(b.device.product));

  const best = scored[0];
  if (!best) return null;
  // Without a brand, the same model name under two brands is too ambiguous to trust.
  if (!brandKey && scored.some((row) => row.extra === best.extra && row.device.brand !== best.device.brand)) {
    return null;
  }
  const alternatives = scored
    .slice(1)
    .filter((row) => row.extra === best.extra)
    .map((row) => row.device)
    .slice(0, 4);
  return { ...best.device, ...updateStatus(best.device.updatesUntil, today), alternatives };
}

/** Product names for a brand, for the model field's suggestions. */
export function chromeOsModelsFor(brand: string): string[] {
  const brandKey = normalBrand(brand);
  if (!brandKey) return [];
  return CHROMEOS_DEVICES.filter((device) => normalBrand(device.brand) === brandKey).map((device) => device.product);
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatUpdateMonth(updatesUntil: string): string {
  const [year, month] = updatesUntil.split("-").map(Number);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}
