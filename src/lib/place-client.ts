import type { PlaceDirectory } from "@/lib/places";

function isDirectory(value: unknown): value is PlaceDirectory {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    (record.source === "openstreetmap" || record.source === "sample") &&
    typeof record.message === "string" &&
    Array.isArray(record.buyers) &&
    !!record.origin &&
    typeof record.origin === "object"
  );
}

/** Ask the server for nearby shops. Throws on a rejected query or a network failure. */
export async function fetchPlaceDirectory(input: {
  query?: string;
  lat?: number;
  lng?: number;
}): Promise<PlaceDirectory> {
  const params = new URLSearchParams();
  if (input.query?.trim()) params.set("q", input.query.trim());
  if (input.lat != null && input.lng != null) {
    params.set("lat", String(input.lat));
    params.set("lng", String(input.lng));
  }
  const response = await fetch(`/api/places?${params}`, { cache: "no-store" });
  const payload: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      payload && typeof payload === "object" && typeof (payload as { error?: unknown }).error === "string"
        ? (payload as { error: string }).error
        : "Could not look up shops.";
    throw new Error(message);
  }
  if (!isDirectory(payload)) throw new Error("Shop lookup returned an unexpected response.");
  return payload;
}
