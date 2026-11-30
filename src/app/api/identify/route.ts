import { generateText, Output } from "ai";
import { connection } from "next/server";
import {
  applyIdentificationNotice,
  identificationFailureNotice,
  identifyFromPhoto,
  GATEWAY_SETUP_NOTICE,
  type PhotoIdentification,
} from "@/lib/identify";
import { DEVICE_TYPES } from "@/lib/types";
import { z } from "zod";

const MAX_BYTES = 1_200_000;

/**
 * google/gemini-2.5-flash is in the AI Gateway catalog with vision and
 * structured-output tags. AI_GATEWAY_MODEL overrides it.
 */
const DEFAULT_VISION_MODEL = "google/gemini-2.5-flash";

const identificationSchema = z.object({
  deviceType: z.enum(DEVICE_TYPES).describe("The kind of device in the photo."),
  brand: z.string().describe("Visible or likely brand. Empty string if unknown."),
  model: z.string().describe("Visible or likely model. Empty string if unknown."),
  estimatedYear: z
    .int()
    .min(1990)
    .max(2035)
    .nullable()
    .describe("Likely model year, or null."),
  visibleCondition: z
    .enum(["working", "damaged", "parts_only", "unknown"])
    .describe("working if intact, damaged if cracked or broken, parts_only if scrap, otherwise unknown."),
  confidence: z.number().min(0).max(1).describe("Confidence as a fraction from 0 to 1, not a percent."),
});

const INSTRUCTIONS = [
  "You identify one retired school electronic device from a photo.",
  "deviceType must be one of: Charger, Laptop, Tablet, Phone, Monitor, Keyboard, Other.",
  "Use an empty string for brand or model when you cannot tell.",
  "estimatedYear is your best model-year guess, or null.",
  "visibleCondition is working when it looks intact, damaged when it is cracked or broken, parts_only when it is clearly scrap, and unknown otherwise.",
  "confidence is a fraction from 0 to 1.",
  "A person will correct this. Do not invent a serial number.",
].join(" ");

function gatewayReady(): boolean {
  if (process.env.AI_GATEWAY_API_KEY?.trim()) return true;
  if (process.env.VERCEL_OIDC_TOKEN?.trim()) return true;
  // On Vercel the OIDC token arrives as the x-vercel-oidc-token request header,
  // which the AI SDK reads during the call. Try there, and explain it if the header is missing.
  return process.env.VERCEL === "1";
}

function logIdentificationFailure(error: unknown) {
  const name = error instanceof Error ? error.name : "Error";
  const raw = error instanceof Error ? error.message : "Photo identification failed.";
  const message = raw
    .replace(/[A-Za-z0-9+/_-]{24,}={0,2}/g, "[redacted]")
    .replace(/\s+/g, " ")
    .slice(0, 280);
  console.error(`Photo identification failed (${name}): ${message}`);
}

function visionModel(): string {
  return process.env.AI_GATEWAY_MODEL?.trim() || DEFAULT_VISION_MODEL;
}

function blankName(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || /^(unknown|n\/a|none|unidentified|not visible)$/i.test(trimmed)) return "";
  return trimmed;
}

function fromModel(output: z.infer<typeof identificationSchema>): PhotoIdentification {
  const confidence = Math.min(1, Math.max(0, output.confidence));
  const percent = Math.round(confidence * 100);
  return {
    deviceType: output.deviceType,
    brand: blankName(output.brand),
    model: blankName(output.model),
    condition: output.visibleCondition === "unknown" ? null : output.visibleCondition,
    estimatedYear: output.estimatedYear,
    confidence,
    source: "model",
    uncertain: confidence < 0.6,
    message: `Read from the photo (${percent}% confidence). Correct anything that looks wrong. The dollar range is still a demo estimate.`,
  };
}

function demo(fileName: string, notice?: string) {
  const base = identifyFromPhoto(fileName);
  const identification = notice ? applyIdentificationNotice(base, notice) : base;
  return Response.json({ identification });
}

export async function POST(request: Request) {
  await connection();
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Expected a photo upload." }, { status: 400 });
  }

  const photo = form.get("photo");
  const named = form.get("fileName");
  const fileName = typeof named === "string" && named.trim() ? named.trim() : "device.jpg";

  if (!(photo instanceof File)) {
    return Response.json({ error: "Choose a photo." }, { status: 400 });
  }
  if (!photo.type.startsWith("image/")) {
    return Response.json({ error: "Choose an image file." }, { status: 400 });
  }
  if (photo.size > MAX_BYTES) {
    return Response.json({ error: "Photo must be under 1 MB." }, { status: 413 });
  }

  if (!gatewayReady()) return demo(fileName, GATEWAY_SETUP_NOTICE);

  try {
    const bytes = new Uint8Array(await photo.arrayBuffer());
    const { output } = await generateText({
      model: visionModel(),
      instructions: INSTRUCTIONS,
      output: Output.object({ schema: identificationSchema }),
      timeout: { totalMs: 20_000 },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: "Identify this device." },
            {
              type: "file",
              mediaType: photo.type || "image/jpeg",
              data: bytes,
              filename: fileName,
            },
          ],
        },
      ],
    });
    if (!output) return demo(fileName, identificationFailureNotice(new Error("empty output")));
    return Response.json({ identification: fromModel(output) });
  } catch (error) {
    logIdentificationFailure(error);
    return demo(fileName, identificationFailureNotice(error));
  }
}
