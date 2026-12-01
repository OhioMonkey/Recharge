import { quoteMockBuyers } from "@/lib/buyers";
import { identifyFromPhoto } from "@/lib/identify";
import { weightLbs } from "@/lib/impact";
import { mockEstimate, type ValuationInput } from "@/lib/valuation";

/** The sample photo the "Try the demo batch" button loads. */
export const DEMO_PHOTO_FILE = "dell-chromebook-working.jpg";

const read = identifyFromPhoto(DEMO_PHOTO_FILE);

/**
 * The exact input the demo batch produces on /log. The homepage previews use it
 * so the numbers on the marketing cards match what a visitor sees in the app.
 */
export const DEMO_DEVICE_INPUT: ValuationInput = {
  deviceType: read.deviceType,
  brand: read.brand,
  model: read.model,
  condition: read.condition ?? "working",
  quantity: 1,
};

export const DEMO_ESTIMATE = mockEstimate(DEMO_DEVICE_INPUT);

export const DEMO_POUNDS = weightLbs(DEMO_DEVICE_INPUT.deviceType, 1);

/** Nearest sample shops with the payout the app would show for the demo device. */
export const DEMO_QUOTES = quoteMockBuyers(DEMO_DEVICE_INPUT, DEMO_ESTIMATE);

export const DEMO_LABEL = [DEMO_DEVICE_INPUT.brand, DEMO_DEVICE_INPUT.model].filter(Boolean).join(" ");
