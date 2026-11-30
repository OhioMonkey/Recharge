import { DEVICE_TYPES, type DeviceCondition } from "@/lib/types";

/** Shown when a photo cannot be read and the file name does not name a device. */
export const SAMPLE_ESTIMATE_LABEL = "Sample estimate – AI identification unavailable";

/**
 * Shown when the vision model is not called or the gateway rejects the call.
 * Names the credential the deployment must have. No secret belongs in this string.
 */
export const GATEWAY_SETUP_NOTICE =
  "Photo identification is off until a Vercel AI Gateway credential is available. Set AI_GATEWAY_API_KEY, or enable OIDC federation on the Vercel project (Settings → Security) so functions receive x-vercel-oidc-token. Optional model override: AI_GATEWAY_MODEL. This is a labeled sample, not a reading of the photo.";

export type PhotoIdentification = {
  deviceType: (typeof DEVICE_TYPES)[number];
  brand: string;
  model: string;
  condition: DeviceCondition | null;
  estimatedYear: number | null;
  /** Fraction from 0 to 1 when a vision model answered. Null for the demo fallback. */
  confidence: number | null;
  source: "model" | "demo";
  /**
   * True when this is a generic sample. The file name did not confidently
   * name a device, so brand and model stay empty.
   */
  uncertain: boolean;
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

function conditionFromName(fileName: string): DeviceCondition | null {
  if (/parts|dead|water/i.test(fileName)) return "parts_only";
  if (/crack|broken|damage/i.test(fileName)) return "damaged";
  if (/working|good/i.test(fileName)) return "working";
  return null;
}

function guessModel(fileName: string, deviceType: (typeof DEVICE_TYPES)[number]): string {
  const lower = fileName.toLowerCase();
  if (lower.includes("macbook")) return "MacBook Air";
  if (lower.includes("chromebook")) return "Chromebook 3100";
  if (lower.includes("thinkpad")) return "ThinkPad E14";
  if (lower.includes("ipad")) return "iPad (9th generation)";
  if (lower.includes("iphone")) return "iPhone 11";
  if (deviceType === "Charger" && lower.includes("usb")) return "65W USB-C charger";
  return "";
}

function uncertainSample(): PhotoIdentification {
  return {
    deviceType: "Other",
    brand: "",
    model: "",
    condition: null,
    estimatedYear: null,
    confidence: null,
    source: "demo",
    uncertain: true,
    message: `${SAMPLE_ESTIMATE_LABEL}. The photo was not read, and the file name did not name a device. Set the device type, brand, and condition. The range updates as you correct them.`,
  };
}

/**
 * Demo fallback used when the vision model is unavailable.
 * A file name contributes a type, brand, or model only when that word is
 * actually in the name. Otherwise the result is a generic sample — never a
 * catalog device presented as a confident read.
 */
export function identifyFromPhoto(fileName: string): PhotoIdentification {
  const matchedType = TYPE_RULES.find((rule) => rule.pattern.test(fileName));
  if (!matchedType) return uncertainSample();

  const matchedBrand = BRAND_RULES.find((rule) => rule.pattern.test(fileName));
  const deviceType = matchedType.deviceType;

  return {
    deviceType,
    brand: matchedBrand?.brand ?? "",
    model: guessModel(fileName, deviceType),
    condition: conditionFromName(fileName),
    estimatedYear: null,
    confidence: null,
    source: "demo",
    uncertain: false,
    message: `Sample estimate from the file name “${fileName}”, not from the photo. Correct anything that looks wrong.`,
  };
}

export const mockPhotoIdentifier: PhotoIdentifier = {
  identify: identifyFromPhoto,
};

/** Turn a gateway or model failure into a sentence the form can show. */
export function identificationFailureNotice(error: unknown): string {
  const message = error instanceof Error ? error.message : "";
  if (
    /x-vercel-oidc-token|No authentication|AI_GATEWAY_API_KEY|Unauthenticated|OIDC|authentication failed/i.test(
      message,
    )
  ) {
    return GATEWAY_SETUP_NOTICE;
  }
  if (/credit|payment method|insufficient funds|budget exceeded|quota/i.test(message)) {
    return "The vision model did not run because the AI Gateway account has no credits. Add credits in the Vercel AI Gateway settings, then try the photo again. This is a labeled sample, not a reading of the photo.";
  }
  if (/timeout|timed out|aborted|AbortError/i.test(message)) {
    return "The vision model timed out before it could read the photo. This is a labeled sample, not a reading of the photo.";
  }
  return "The vision model could not read this photo. This is a labeled sample, not a reading of the photo.";
}

/** Keep the demo fields, and say why the photo itself was not read. */
export const LOW_CONFIDENCE = 0.6;

/** Filename guesses and weak model reads should be corrected before they are trusted. */
export function isUncertainIdentification(identification: PhotoIdentification): boolean {
  if (identification.uncertain || identification.source === "demo") return true;
  return identification.confidence != null && identification.confidence < LOW_CONFIDENCE;
}

export function identificationBadge(identification: PhotoIdentification): string | null {
  if (!isUncertainIdentification(identification)) return null;
  if (identification.source === "demo") return "File name only";
  if (identification.confidence != null && identification.confidence < LOW_CONFIDENCE) {
    return "Low confidence";
  }
  return "Uncertain";
}

export function applyIdentificationNotice(
  base: PhotoIdentification,
  notice: string,
): PhotoIdentification {
  const rest = base.uncertain
    ? base.message.slice(SAMPLE_ESTIMATE_LABEL.length).replace(/^[\s.–-]+/, "")
    : base.message;
  return {
    ...base,
    uncertain: true,
    source: "demo",
    confidence: null,
    message: `${SAMPLE_ESTIMATE_LABEL}. ${notice} ${rest}`.replace(/\s+/g, " ").trim(),
  };
}
