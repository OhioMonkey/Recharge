import type { Device, Offer, OfferStatus } from "@/lib/types";

/**
 * Typical unit weights in pounds. These are estimates for storytelling,
 * not a scale reading of the photographed device.
 *
 * Rounded midpoints of commonly published product weights:
 * - Laptop, 4.2 lb. Education Chromebooks often ship near 3 lb and many
 *   14-inch school notebooks near 3.5–5 lb. EPA treats computers as their
 *   own, much heavier category than phones in its electronics guidance
 *   (https://www.epa.gov/recycle/electronics-donation-and-recycling).
 * - Tablet, 1.1 lb. Consumer tablets commonly land around 1–1.5 lb.
 * - Phone, 0.4 lb. Modern smartphones are commonly about 6–8 ounces.
 * - Monitor, 9 lb. A 22–24 inch LED display with a stand is commonly
 *   6–12 lb. Older CRT monitors were far heavier; school fleets are
 *   mostly flat panels now.
 * - Keyboard, 1.5 lb. Full-size wired keyboards commonly weigh 1–2 lb.
 * - Charger, 0.55 lb. Laptop power adapters commonly weigh 0.4–0.9 lb.
 * - Other, 2 lb. A placeholder when the type is unknown.
 *
 * The marketing page's "62 Mt" figure is separate: the UNITAR Global
 * E-waste Monitor 2024 reported 62 million tonnes of e-waste generated
 * in 2022 (https://ewastemonitor.info/the-global-e-waste-monitor-2024/).
 */
export const DEVICE_WEIGHT_LBS: Record<string, number> = {
  Laptop: 4.2,
  Tablet: 1.1,
  Phone: 0.4,
  Monitor: 9,
  Keyboard: 1.5,
  Charger: 0.55,
  Other: 2,
};

/**
 * Avoided greenhouse gas, kilograms CO2e, if one working device is reused
 * instead of a new purchase.
 *
 * Published notebook LCAs commonly put a laptop's lifecycle footprint in
 * the low hundreds of kilograms, with manufacturing the largest share
 * (manufacturer product environmental reports, and the order of magnitude
 * used in EU ICT footprint summaries). These factors sit inside that
 * range and step down for smaller devices. They are not a measurement of
 * a specific serial number.
 *
 * Recycling is credited at RECYCLE_SHARE of the reuse factor. Material
 * recovery avoids much less than skipping a new device. EPA prefers
 * donation and reuse for working electronics and does not publish one
 * official per-device CO2e number, so this split is an explicit estimate.
 * Unknown condition uses the recycling credit.
 */
export const REUSE_CO2E_KG: Record<string, number> = {
  Laptop: 220,
  Tablet: 75,
  Phone: 45,
  Monitor: 140,
  Keyboard: 10,
  Charger: 6,
  Other: 25,
};

export const RECYCLE_SHARE = 0.15;

export type Disposition = "reuse" | "recycle";

export type ImpactSummary = {
  pounds: number;
  co2eKg: number;
  reusedUnits: number;
  recycledUnits: number;
  estimatedDollars: number;
  revenueDollars: number;
  paidDollars: number;
  deviceUnits: number;
};

export type ImpactPoint = {
  isoDate: string;
  label: string;
  pounds: number;
  dollars: number;
};

export function unitWeightLbs(deviceType: string): number {
  return DEVICE_WEIGHT_LBS[deviceType] ?? DEVICE_WEIGHT_LBS.Other;
}

export function weightLbs(deviceType: string, quantity: number): number {
  return unitWeightLbs(deviceType) * Math.max(0, quantity);
}

export function dispositionFor(condition: string): Disposition {
  return condition === "working" ? "reuse" : "recycle";
}

export function co2eKg(deviceType: string, condition: string, quantity: number): number {
  const unit = REUSE_CO2E_KG[deviceType] ?? REUSE_CO2E_KG.Other;
  const factor = dispositionFor(condition) === "reuse" ? 1 : RECYCLE_SHARE;
  return unit * factor * Math.max(0, quantity);
}

export type MeasuredResults = {
  devicesLogged: number;
  verifiedReuseUnits: number;
  netPayout: number;
};

/** Counts and dollars that were recorded. Projected pounds and CO2e stay in summarizeImpact. */
export function measuredResults(devices: Device[], offers: Offer[]): MeasuredResults {
  let verifiedReuseUnits = 0;
  let netPayout = 0;
  for (const offer of offers) {
    if (offer.simulated !== false) continue;
    const device = devices.find((item) => item.id === offer.device_id);
    const fees = (device?.pickup_fee ?? 0) + (device?.other_fee ?? 0);
    if (offer.status === "picked_up" || offer.status === "paid") {
      if (offer.condition === "working") verifiedReuseUnits += Math.max(0, offer.quantity);
    }
    if (offer.status === "paid") netPayout += Math.max(0, offer.payout - fees);
  }
  return {
    devicesLogged: devices.length,
    verifiedReuseUnits,
    netPayout,
  };
}

export function summarizeImpact(devices: Device[], offers: Offer[]): ImpactSummary {
  let pounds = 0;
  let co2eKgTotal = 0;
  let reusedUnits = 0;
  let recycledUnits = 0;
  let estimatedDollars = 0;
  let deviceUnits = 0;

  for (const device of devices) {
    const quantity = Math.max(0, device.quantity);
    deviceUnits += quantity;
    pounds += weightLbs(device.device_type, quantity);
    co2eKgTotal += co2eKg(device.device_type, device.condition, quantity);
    estimatedDollars += device.estimated_value;
    if (dispositionFor(device.condition) === "reuse") reusedUnits += quantity;
    else recycledUnits += quantity;
  }

  let revenueDollars = 0;
  let paidDollars = 0;
  for (const offer of offers) {
    // A simulated payout is a practice number. It is not money the school received.
    if (offer.simulated !== false) continue;
    if (offer.status === "paid") {
      revenueDollars += offer.payout;
      paidDollars += offer.payout;
    }
  }

  return {
    pounds,
    co2eKg: co2eKgTotal,
    reusedUnits,
    recycledUnits,
    estimatedDollars,
    revenueDollars,
    paidDollars,
    deviceUnits,
  };
}

export function cumulativeImpact(devices: Device[]): ImpactPoint[] {
  const sorted = [...devices].sort((a, b) => a.created_at.localeCompare(b.created_at));
  const byDay = new Map<string, { pounds: number; dollars: number }>();

  for (const device of sorted) {
    const date = new Date(device.created_at);
    if (Number.isNaN(date.getTime())) continue;
    const key = date.toISOString().slice(0, 10);
    const current = byDay.get(key) ?? { pounds: 0, dollars: 0 };
    current.pounds += weightLbs(device.device_type, device.quantity);
    current.dollars += device.estimated_value;
    byDay.set(key, current);
  }

  let pounds = 0;
  let dollars = 0;
  const points: ImpactPoint[] = [];
  for (const [isoDate, day] of byDay) {
    pounds += day.pounds;
    dollars += day.dollars;
    points.push({
      isoDate,
      label: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
      }).format(new Date(`${isoDate}T12:00:00`)),
      pounds,
      dollars,
    });
  }

  return points.slice(-10);
}

export type PayoutBreakdown = {
  counts: Record<OfferStatus, number>;
  payouts: Record<OfferStatus, number>;
  /** Accepted, picked up, and paid demo payouts. Not money received. */
  committed: number;
  paid: number;
  /** Requested and offered. Not revenue yet. */
  inMotion: number;
};

export function payoutBreakdown(offers: Offer[]): PayoutBreakdown {
  const counts: Record<OfferStatus, number> = {
    requested: 0,
    offered: 0,
    sent: 0,
    quoted: 0,
    accepted: 0,
    picked_up: 0,
    paid: 0,
  };
  const payouts: Record<OfferStatus, number> = {
    requested: 0,
    offered: 0,
    sent: 0,
    quoted: 0,
    accepted: 0,
    picked_up: 0,
    paid: 0,
  };

  for (const offer of offers) {
    counts[offer.status] += 1;
    payouts[offer.status] += offer.payout;
  }

  return {
    counts,
    payouts,
    committed: payouts.accepted + payouts.picked_up + payouts.paid,
    paid: payouts.paid,
    inMotion: payouts.requested + payouts.offered + payouts.sent + payouts.quoted,
  };
}
