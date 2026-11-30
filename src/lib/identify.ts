import { DEVICE_TYPES, type DeviceCondition } from "@/lib/types";

export type PhotoIdentification = {
  deviceType: (typeof DEVICE_TYPES)[number];
  brand: string;
  model: string;
  condition: DeviceCondition | null;
  estimatedYear: number | null;
  /** Fraction from 0 to 1 when a vision model answered. Null for the demo fallback. */
  confidence: number | null;
  source: "model" | "demo";
  message: string;
};

/** Swap this for a vision API. The mock never reads image pixels. */
export interface PhotoIdentifier {
  identify(fileName: string): PhotoIdentification;
}

const TYPE_RULES: {
  pattern: RegExp;
  deviceType: (typeof DEVICE_TYPES)[number];
}[] = [
  { pattern: /chromebook|laptop|macbook|notebook|thinkpad/i, deviceType: "Laptop" },
  { pattern: /ipad|tablet/i, deviceType: "Tablet" },
  { pattern: /iphone|phone|pixel|galaxy/i, deviceType: "Phone" },
  { pattern: /charger|adapter|brick/i, deviceType: "Charger" },
  { pattern: /monitor|display/i, deviceType: "Monitor" },
  { pattern: /keyboard/i, deviceType: "Keyboard" },
];

const BRAND_RULES: { pattern: RegExp; brand: string }[] = [
  { pattern: /apple|macbook|ipad|iphone/i, brand: "Apple" },
  { pattern: /dell/i, brand: "Dell" },
  { pattern: /lenovo|thinkpad/i, brand: "Lenovo" },
  { pattern: /samsung|galaxy/i, brand: "Samsung" },
  { pattern: /google|pixel/i, brand: "Google" },
  { pattern: /hewlett|\bhp\b/i, brand: "HP" },
  { pattern: /acer/i, brand: "Acer" },
  { pattern: /asus/i, brand: "Asus" },
  { pattern: /microsoft|surface/i, brand: "Microsoft" },
];

const SAMPLE: Record<
  (typeof DEVICE_TYPES)[number],
  { brand: string; model: string }
> = {
  Laptop: { brand: "Dell", model: "Chromebook 3100" },
  Tablet: { brand: "Apple", model: "iPad (9th generation)" },
  Phone: { brand: "Samsung", model: "Galaxy A14" },
  Charger: { brand: "Dell", model: "65W USB-C charger" },
  Monitor: { brand: "HP", model: "24mh" },
  Keyboard: { brand: "Logitech", model: "K120" },
  Other: { brand: "Dell", model: "Chromebook 3100" },
};

function conditionFromName(fileName: string): DeviceCondition | null {
  if (/parts|dead|water/i.test(fileName)) return "parts_only";
  if (/crack|broken|damage/i.test(fileName)) return "damaged";
  if (/working|good/i.test(fileName)) return "working";
  return null;
}

export function identifyFromPhoto(fileName: string): PhotoIdentification {
  const matchedType = TYPE_RULES.find((rule) => rule.pattern.test(fileName));
  const matchedBrand = BRAND_RULES.find((rule) => rule.pattern.test(fileName));
  const deviceType = matchedType?.deviceType ?? "Laptop";
  const sample = SAMPLE[deviceType];
  const usedFileName = Boolean(matchedType || matchedBrand);
  const brand = matchedBrand?.brand ?? sample.brand;
  const model = matchedType ? guessModel(fileName, deviceType, sample.model) : sample.model;

  const message = usedFileName
    ? `Demo estimate. Suggested from the file name “${fileName}”, not from the photo.`
    : "Demo estimate. The file name did not match a device, so this is a sample suggestion. The photo was not read by a model.";

  return {
    deviceType,
    brand,
    model,
    condition: conditionFromName(fileName),
    estimatedYear: null,
    confidence: null,
    source: "demo",
    message,
  };
}

function guessModel(
  fileName: string,
  deviceType: (typeof DEVICE_TYPES)[number],
  fallback: string,
): string {
  const lower = fileName.toLowerCase();
  if (lower.includes("macbook")) return "MacBook Air";
  if (lower.includes("chromebook")) return "Chromebook 3100";
  if (lower.includes("thinkpad")) return "ThinkPad E14";
  if (lower.includes("ipad")) return "iPad (9th generation)";
  if (lower.includes("iphone")) return "iPhone 11";
  if (deviceType === "Charger" && lower.includes("usb")) return "65W USB-C charger";
  return fallback;
}

export const mockPhotoIdentifier: PhotoIdentifier = {
  identify: identifyFromPhoto,
};
