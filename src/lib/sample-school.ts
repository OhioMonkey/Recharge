import { MOCK_BUYERS, quoteMockBuyers } from "@/lib/buyers";
import { readStoredDevices, writeStoredDevices } from "@/lib/devices";
import { co2eKg, weightLbs } from "@/lib/impact";
import { readStoredOffers, writeStoredOffers } from "@/lib/offers";
import type { Device, Offer, OfferStatus } from "@/lib/types";
import { mockEstimate, type ValuationInput } from "@/lib/valuation";

export const SAMPLE_SCHOOL_NAME = "Cedar Pine Sample School";
export const SAMPLE_ID_PREFIX = "sample-";

export type SampleSchoolData = {
  devices: Device[];
  offers: Offer[];
};

type Seed = {
  id: string;
  deviceType: string;
  brand: string;
  model: string;
  condition: string;
  quantity: number;
  year: number | null;
  daysAgo: number;
  note: string;
  buyerId?: string;
  status?: OfferStatus;
};

const SEEDS: Seed[] = [
  {
    id: "sample-chromebooks",
    deviceType: "Laptop",
    brand: "Dell",
    model: "Chromebook 3100",
    condition: "working",
    quantity: 18,
    year: 2019,
    daysAgo: 20,
    note: "Cart 2 still boots.",
    buyerId: "peninsula-refurb",
    status: "paid",
  },
  {
    id: "sample-ipads",
    deviceType: "Tablet",
    brand: "Apple",
    model: "iPad (9th generation)",
    condition: "working",
    quantity: 10,
    year: 2021,
    daysAgo: 15,
    note: "Library iPads, cases included.",
    buyerId: "campus-reuse",
    status: "accepted",
  },
  {
    id: "sample-monitors",
    deviceType: "Monitor",
    brand: "HP",
    model: "24mh",
    condition: "damaged",
    quantity: 8,
    year: 2018,
    daysAgo: 11,
    note: "Cracked stands, panels still work.",
    buyerId: "bay-rescue",
    status: "picked_up",
  },
  {
    id: "sample-chargers",
    deviceType: "Charger",
    brand: "Dell",
    model: "65W USB-C charger",
    condition: "working",
    quantity: 36,
    year: null,
    daysAgo: 6,
    note: "Spare chargers from the science lab.",
    buyerId: "alma-parts",
    status: "offered",
  },
  {
    id: "sample-thinkpads",
    deviceType: "Laptop",
    brand: "Lenovo",
    model: "ThinkPad E14",
    condition: "parts_only",
    quantity: 4,
    year: 2016,
    daysAgo: 2,
    note: "These will not power on.",
    buyerId: "shoreline",
    status: "requested",
  },
  {
    id: "sample-keyboards",
    deviceType: "Keyboard",
    brand: "Logitech",
    model: "K120",
    condition: "unknown",
    quantity: 22,
    year: null,
    daysAgo: 0,
    note: "A few keycaps are missing.",
  },
];

export function isSampleId(id: string): boolean {
  return id.startsWith(SAMPLE_ID_PREFIX);
}

function fictionalNote(detail: string): string {
  return `Fictional sample. ${SAMPLE_SCHOOL_NAME}. ${detail}`;
}

function atDaysAgo(now: Date, days: number): string {
  const date = new Date(now.getTime());
  date.setUTCHours(16, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString();
}

export type SampleClosetEstimate = {
  name: string;
  deviceUnits: number;
  estimatedDollars: number;
  pounds: number;
  co2eKg: number;
  deviceTypes: string[];
};

/**
 * Demo price, weight, and CO2e for the fictional closet.
 * Uses the same seeds and estimate rules as buildSampleSchool, without a clock.
 */
export function estimateSampleCloset(): SampleClosetEstimate {
  let deviceUnits = 0;
  let estimatedDollars = 0;
  let pounds = 0;
  let co2e = 0;
  const deviceTypes: string[] = [];

  for (const seed of SEEDS) {
    const estimate = mockEstimate({
      deviceType: seed.deviceType,
      brand: seed.brand,
      model: seed.model,
      condition: seed.condition,
      quantity: seed.quantity,
    });
    deviceUnits += seed.quantity;
    estimatedDollars += estimate.midpoint;
    pounds += weightLbs(seed.deviceType, seed.quantity);
    co2e += co2eKg(seed.deviceType, seed.condition, seed.quantity);
    if (!deviceTypes.includes(seed.deviceType)) deviceTypes.push(seed.deviceType);
  }

  return {
    name: SAMPLE_SCHOOL_NAME,
    deviceUnits,
    estimatedDollars,
    pounds,
    co2eKg: co2e,
    deviceTypes,
  };
}

/** Six fictional devices and one offer in every status. Nothing here is a real school. */
export function buildSampleSchool(now = new Date()): SampleSchoolData {
  const devices: Device[] = [];
  const offers: Offer[] = [];

  for (const seed of SEEDS) {
    const input: ValuationInput = {
      deviceType: seed.deviceType,
      brand: seed.brand,
      model: seed.model,
      condition: seed.condition,
      quantity: seed.quantity,
    };
    const estimate = mockEstimate(input);
    const created = atDaysAgo(now, seed.daysAgo);
    const notes = fictionalNote(seed.note);
    devices.push({
      id: seed.id,
      device_type: seed.deviceType,
      brand: seed.brand,
      model: seed.model,
      condition: seed.condition,
      quantity: seed.quantity,
      estimated_value: estimate.midpoint,
      value_low: estimate.low,
      value_high: estimate.high,
      estimated_year: seed.year,
      serial_number: null,
      notes,
      created_at: created,
    });

    if (!seed.buyerId || !seed.status) continue;
    const buyer = MOCK_BUYERS.find((item) => item.id === seed.buyerId);
    if (!buyer) throw new Error(`Unknown sample buyer ${seed.buyerId}`);
    const quote = quoteMockBuyers(input, estimate).find((item) => item.buyer.id === buyer.id);
    if (!quote) throw new Error(`No sample quote for ${seed.buyerId}`);
    offers.push({
      id: `sample-offer-${seed.id.slice(SAMPLE_ID_PREFIX.length)}`,
      device_id: seed.id,
      device_type: seed.deviceType,
      brand: seed.brand,
      model: seed.model,
      condition: seed.condition,
      quantity: seed.quantity,
      buyer_id: buyer.id,
      buyer_name: buyer.name,
      payout: quote.payout,
      estimated_value: estimate.midpoint,
      status: seed.status,
      notes,
      created_at: created,
      updated_at: created,
    });
  }

  devices.sort((a, b) => b.created_at.localeCompare(a.created_at));
  offers.sort((a, b) => b.created_at.localeCompare(a.created_at));
  return { devices, offers };
}

export function containsSampleSchool(
  devices: { id: string }[],
  offers: { id: string }[],
): boolean {
  return devices.some((device) => isSampleId(device.id)) || offers.some((offer) => isSampleId(offer.id));
}

export function mergeSampleSchool(
  devices: Device[],
  offers: Offer[],
  sample: SampleSchoolData = buildSampleSchool(),
): SampleSchoolData {
  return {
    devices: [...sample.devices, ...devices.filter((device) => !isSampleId(device.id))],
    offers: [...sample.offers, ...offers.filter((offer) => !isSampleId(offer.id))],
  };
}

export function withoutSample(devices: Device[], offers: Offer[]): SampleSchoolData {
  return {
    devices: devices.filter((device) => !isSampleId(device.id)),
    offers: offers.filter((offer) => !isSampleId(offer.id)),
  };
}

export function loadSampleSchool(): SampleSchoolData {
  const next = mergeSampleSchool(readStoredDevices(), readStoredOffers());
  writeStoredDevices(next.devices);
  writeStoredOffers(next.offers);
  return next;
}

export function clearSampleData(): SampleSchoolData {
  const next = withoutSample(readStoredDevices(), readStoredOffers());
  writeStoredDevices(next.devices);
  writeStoredOffers(next.offers);
  return next;
}
