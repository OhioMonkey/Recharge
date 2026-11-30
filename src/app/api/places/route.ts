import { connection } from "next/server";
import { PlaceQueryError, searchPlaces } from "@/lib/place-directory";

export const maxDuration = 30;

function numberOrNull(value: string | null): number | null {
  if (value == null || value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export async function GET(request: Request) {
  await connection();
  const url = new URL(request.url);
  const lat = numberOrNull(url.searchParams.get("lat"));
  const lng = numberOrNull(url.searchParams.get("lng"));
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return Response.json({ error: "That location is not a number." }, { status: 400 });
  }

  try {
    const directory = await searchPlaces({
      query: url.searchParams.get("q") ?? "",
      lat,
      lng,
    });
    return Response.json(directory);
  } catch (error) {
    if (error instanceof PlaceQueryError) {
      // 200 so a ZIP that does not exist is a message, not a failed network request in the console.
      return Response.json({ error: error.message });
    }
    console.error("Shop lookup failed before a directory could be built.");
    return Response.json(
      { error: "Shop lookup failed. Try the ZIP again in a moment." },
      { status: 502 },
    );
  }
}
