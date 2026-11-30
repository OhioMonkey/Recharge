import { identifyFromPhoto, type PhotoIdentification } from "@/lib/identify";

function isIdentification(value: unknown): value is PhotoIdentification {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.deviceType === "string" &&
    typeof record.brand === "string" &&
    typeof record.model === "string" &&
    (record.source === "model" || record.source === "demo") &&
    typeof record.message === "string" &&
    (record.uncertain === undefined || typeof record.uncertain === "boolean")
  );
}

/** Ask the server to read a prepared photo. Network and model failures use the demo identifier. */
export async function identifyPreparedPhoto(file: File, originalName: string): Promise<PhotoIdentification> {
  const fallbackName = originalName.trim() || file.name || "device.jpg";
  try {
    const body = new FormData();
    body.set("photo", file, file.name || "device.jpg");
    body.set("fileName", fallbackName);
    const response = await fetch("/api/identify", { method: "POST", body });
    if (!response.ok) return identifyFromPhoto(fallbackName);
    const payload: unknown = await response.json();
    if (!payload || typeof payload !== "object") return identifyFromPhoto(fallbackName);
    const identification = (payload as { identification?: unknown }).identification;
    if (!isIdentification(identification)) return identifyFromPhoto(fallbackName);
    return { ...identification, uncertain: identification.uncertain === true };
  } catch {
    return identifyFromPhoto(fallbackName);
  }
}
