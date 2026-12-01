import type { Buyer, PlaceOrigin } from "@/lib/buyers";
import { createPacedQueue } from "@/lib/paced-queue";
import {
  SHOP_RADIUS_MILES,
  buyerFromNominatim,
  buyerFromOverpass,
  directoryForOrigin,
  directoryMessage,
  nearestBuyers,
  overpassQuery,
  viewboxAround,
  type NominatimHit,
  type OverpassElement,
  type PlaceDirectory,
} from "@/lib/places";

const USER_AGENT = "Recharge/1.0 (https://recharge-deskside.vercel.app; school e-waste shop finder)";

const OVERPASS_ENDPOINTS = [
  "https://overpass-api.de/api/interpreter",
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
];

const NOMINATIM_QUERIES = ["electronics recycling", "e-waste", "computer repair", "cell phone repair", "computer shop"];

const SUCCESS_TTL_MS = 10 * 60 * 1000;
const EMPTY_TTL_MS = 2 * 60 * 1000;

type CacheEntry = { at: number; ttl: number; value: PlaceDirectory };

const cache = new Map<string, CacheEntry>();
const paceNominatim = createPacedQueue(1100);

export class PlaceQueryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PlaceQueryError";
  }
}

function readCache(key: string): PlaceDirectory | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > entry.ttl) {
    cache.delete(key);
    return null;
  }
  return entry.value;
}

function writeCache(key: string, value: PlaceDirectory) {
  const ttl = value.buyers.length > 0 ? SUCCESS_TTL_MS : EMPTY_TTL_MS;
  cache.set(key, { at: Date.now(), ttl, value });
}

async function nominatim(url: string): Promise<unknown> {
  return paceNominatim(async () => {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "User-Agent": USER_AGENT,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Nominatim responded ${response.status}.`);
    return response.json();
  });
}

function originLabel(query: string, displayName: string): string {
  const parts = displayName
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  if (/^\d{5}/.test(query) && parts.length >= 2) return `${parts[0]}, ${parts[1]}`;
  if (parts.length > 0) return parts.slice(0, 3).join(", ");
  return query;
}

async function geocode(query: string): Promise<PlaceOrigin> {
  const params = new URLSearchParams({
    format: "jsonv2",
    limit: "1",
    addressdetails: "1",
    q: /^\d{5}(?:-\d{4})?$/.test(query) ? `${query}, United States` : query,
  });
  const payload = await nominatim(`https://nominatim.openstreetmap.org/search?${params}`);
  if (!Array.isArray(payload) || payload.length === 0) {
    throw new PlaceQueryError("No place matched that ZIP or address.");
  }
  const hit = payload[0] as NominatimHit & { display_name?: string };
  const lat = Number(hit.lat);
  const lng = Number(hit.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    throw new PlaceQueryError("No place matched that ZIP or address.");
  }
  return {
    label: originLabel(query, hit.display_name || query),
    lat,
    lng,
  };
}

/** Ask every Overpass mirror at once and keep the first good answer. */
async function searchOverpass(origin: PlaceOrigin): Promise<Buyer[] | null> {
  const radiusMeters = SHOP_RADIUS_MILES * 1609.34;
  const query = overpassQuery(origin.lat, origin.lng, radiusMeters);
  const attempts = OVERPASS_ENDPOINTS.map(async (endpoint) => {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "*/*",
        "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
        "User-Agent": USER_AGENT,
      },
      body: new URLSearchParams({ data: query }),
      cache: "no-store",
      signal: AbortSignal.timeout(7_000),
    });
    if (!response.ok) throw new Error(`Overpass responded ${response.status}.`);
    const payload = (await response.json()) as { elements?: OverpassElement[] };
    if (!payload || !Array.isArray(payload.elements)) throw new Error("Overpass sent no elements.");
    const buyers = payload.elements
      .map((element) => buyerFromOverpass(element, origin))
      .filter((buyer): buyer is Buyer => buyer !== null);
    return nearestBuyers(buyers, origin);
  });
  try {
    return await Promise.any(attempts);
  } catch {
    return null;
  }
}

async function searchNominatimShops(origin: PlaceOrigin): Promise<Buyer[] | null> {
  const viewbox = viewboxAround(origin.lat, origin.lng, SHOP_RADIUS_MILES);
  const found: Buyer[] = [];
  let sawSuccess = false;
  for (const q of NOMINATIM_QUERIES) {
    try {
      const params = new URLSearchParams({
        format: "jsonv2",
        limit: "10",
        addressdetails: "1",
        extratags: "1",
        bounded: "1",
        viewbox,
        q,
      });
      const payload = await nominatim(`https://nominatim.openstreetmap.org/search?${params}`);
      if (!Array.isArray(payload)) continue;
      sawSuccess = true;
      for (const row of payload) {
        const buyer = buyerFromNominatim(row as NominatimHit, origin);
        if (buyer) found.push(buyer);
      }
    } catch {
      continue;
    }
  }
  if (!sawSuccess) return null;
  return nearestBuyers(found, origin);
}

export async function searchPlaces(input: {
  query?: string;
  lat?: number | null;
  lng?: number | null;
}): Promise<PlaceDirectory> {
  const query = input.query?.trim() ?? "";
  const hasLat = input.lat != null && Number.isFinite(input.lat);
  const hasLng = input.lng != null && Number.isFinite(input.lng);
  if ((hasLat && !hasLng) || (!hasLat && hasLng)) {
    throw new PlaceQueryError("Enter both latitude and longitude, or a ZIP or address.");
  }
  if (hasLat && hasLng) {
    if (input.lat! < -90 || input.lat! > 90 || input.lng! < -180 || input.lng! > 180) {
      throw new PlaceQueryError("That location is outside the map.");
    }
  }
  if (!hasLat && !query) {
    throw new PlaceQueryError("Enter a school ZIP, address, or use your location.");
  }
  if (query.length > 180) {
    throw new PlaceQueryError("Use a shorter ZIP or address.");
  }

  const origin: PlaceOrigin = hasLat && hasLng
    ? { label: query || "Your location", lat: input.lat!, lng: input.lng! }
    : await geocode(query);

  const key = `${origin.lat.toFixed(2)},${origin.lng.toFixed(2)}`;
  const cached = readCache(key);
  if (cached) return directoryForOrigin(cached, origin);

  // Run both sources at once. The map query is richer, place search is the fallback,
  // so a slow Overpass mirror no longer adds its timeout to every search.
  const [overpass, nominatimShops] = await Promise.all([
    searchOverpass(origin),
    searchNominatimShops(origin),
  ]);
  if (overpass && overpass.length > 0) {
    const directory: PlaceDirectory = {
      source: "openstreetmap",
      provider: "overpass",
      message: directoryMessage(overpass.length, origin, "overpass"),
      origin,
      buyers: overpass,
    };
    writeCache(key, directory);
    return directory;
  }

  if (nominatimShops && nominatimShops.length > 0) {
    const directory: PlaceDirectory = {
      source: "openstreetmap",
      provider: "nominatim",
      message: directoryMessage(nominatimShops.length, origin, "nominatim"),
      origin,
      buyers: nominatimShops,
    };
    writeCache(key, directory);
    return directory;
  }

  if (overpass || nominatimShops) {
    const directory: PlaceDirectory = {
      source: "openstreetmap",
      provider: overpass ? "overpass" : "nominatim",
      message: directoryMessage(0, origin, overpass ? "overpass" : "nominatim"),
      origin,
      buyers: [],
    };
    writeCache(key, directory);
    return directory;
  }

  // No made-up shops: say the directory is busy so the school can try again.
  throw new PlaceQueryError(
    `OpenStreetMap did not answer for ${origin.label}. Try again in a moment.`,
  );
}
