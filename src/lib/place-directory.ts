import type { Buyer, PlaceOrigin } from "@/lib/buyers";
import {
  SHOP_RADIUS_MILES,
  buyerFromNominatim,
  buyerFromOverpass,
  directoryMessage,
  nearestBuyers,
  overpassQuery,
  sampleDirectory,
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

const NOMINATIM_QUERIES = ["computer repair", "electronics recycling", "computer shop", "cell phone repair"];

const SUCCESS_TTL_MS = 10 * 60 * 1000;
const EMPTY_TTL_MS = 2 * 60 * 1000;

type CacheEntry = { at: number; ttl: number; value: PlaceDirectory };

const cache = new Map<string, CacheEntry>();
let lastNominatimAt = 0;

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
  const wait = 1100 - (Date.now() - lastNominatimAt);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  lastNominatimAt = Date.now();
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

async function searchOverpass(origin: PlaceOrigin): Promise<Buyer[] | null> {
  const radiusMeters = SHOP_RADIUS_MILES * 1609.34;
  const query = overpassQuery(origin.lat, origin.lng, radiusMeters);
  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          Accept: "*/*",
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
          "User-Agent": USER_AGENT,
        },
        body: new URLSearchParams({ data: query }),
        cache: "no-store",
        signal: AbortSignal.timeout(8_000),
      });
      if (!response.ok) continue;
      const payload = (await response.json()) as { elements?: OverpassElement[] };
      if (!payload || !Array.isArray(payload.elements)) continue;
      const buyers = payload.elements
        .map((element) => buyerFromOverpass(element, origin))
        .filter((buyer): buyer is Buyer => buyer !== null);
      return nearestBuyers(buyers, origin);
    } catch {
      continue;
    }
  }
  return null;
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
      if (nearestBuyers(found, origin).length >= 8) break;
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
  if (cached) return { ...cached, origin: { ...cached.origin, label: origin.label } };

  const overpass = await searchOverpass(origin);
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

  const nominatimShops = await searchNominatimShops(origin);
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

  return sampleDirectory(
    `OpenStreetMap did not respond for ${origin.label}, so these are fictional sample shops around Menlo Park. Names, addresses, and payouts are not live offers.`,
  );
}
