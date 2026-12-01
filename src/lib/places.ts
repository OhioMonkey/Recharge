import {
  MOCK_BUYERS,
  SAMPLE_CAMPUS,
  distanceMiles,
  sharesForKind,
  type Buyer,
  type BuyerKind,
  type PlaceOrigin,
} from "@/lib/buyers";

export const SHOP_RADIUS_MILES = 15;

export const SAMPLE_DIRECTORY_MESSAGE =
  "OpenStreetMap did not respond, so these are fictional sample shops around Menlo Park. Names, addresses, and payouts are not live offers.";

export type PlaceProvider = "overpass" | "nominatim" | "sample";

export type PlaceDirectory = {
  source: "openstreetmap" | "sample";
  provider: PlaceProvider;
  message: string;
  origin: PlaceOrigin;
  buyers: Buyer[];
};

export type OverpassElement = {
  type?: string;
  id?: number;
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: Record<string, string>;
};

export type NominatimHit = {
  osm_type?: string;
  osm_id?: number;
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  category?: string;
  type?: string;
  address?: Record<string, string>;
  extratags?: Record<string, string>;
};

const OSM_TYPES = new Set(["node", "way", "relation"]);

export function sampleDirectory(message = SAMPLE_DIRECTORY_MESSAGE): PlaceDirectory {
  return {
    source: "sample",
    provider: "sample",
    message,
    origin: {
      label: `${SAMPLE_CAMPUS.name}, ${SAMPLE_CAMPUS.city}`,
      lat: SAMPLE_CAMPUS.lat,
      lng: SAMPLE_CAMPUS.lng,
      sample: true,
    },
    buyers: MOCK_BUYERS.map((buyer) => ({ ...buyer, source: "sample" as const })),
  };
}

export function overpassQuery(lat: number, lng: number, radiusMeters: number): string {
  const around = `(around:${Math.round(radiusMeters)},${lat},${lng})`;
  const filters = [
    `nwr["shop"="computer"]${around}`,
    `nwr["shop"="electronics"]${around}`,
    `nwr["shop"="mobile_phone"]${around}`,
    `nwr["craft"="electronics_repair"]${around}`,
    `nwr["amenity"="recycling"]["recycling:computers"="yes"]${around}`,
    `nwr["amenity"="recycling"]["recycling:electrical_appliances"="yes"]${around}`,
    `nwr["amenity"="recycling"]["recycling:small_appliances"="yes"]${around}`,
  ];
  return `[out:json][timeout:18];(${filters.join(";")};);out center tags 60;`;
}

export function viewboxAround(lat: number, lng: number, miles: number): string {
  const latDelta = miles / 69;
  const cosine = Math.cos((lat * Math.PI) / 180);
  const lngDelta = miles / (69 * (Math.abs(cosine) < 0.01 ? 0.01 : cosine));
  const left = lng - lngDelta;
  const right = lng + lngDelta;
  const top = lat + latDelta;
  const bottom = lat - latDelta;
  return `${left},${top},${right},${bottom}`;
}

export function classifyShop(tags: Record<string, string>, name: string): BuyerKind | null {
  const amenity = tags.amenity ?? "";
  const shop = tags.shop ?? "";
  const craft = tags.craft ?? "";
  const blob = `${name} ${shop} ${craft} ${amenity}`.toLowerCase();
  const recyclesElectronics = [
    "recycling:computers",
    "recycling:electrical_appliances",
    "recycling:small_appliances",
    "recycling:electronic_scrap",
    "recycling:white_goods",
  ].some((key) => tags[key] === "yes");

  if (amenity === "recycling" || amenity === "recycling_centre") {
    if (recyclesElectronics || /electron|e-?waste|computer|appliance/.test(blob)) return "recycler";
    return null;
  }
  if (!/computer|electron|phone|laptop|tablet|repair|recycl/.test(blob) && shop === "" && craft === "") {
    return null;
  }
  if (/recycl|e-?waste/.test(blob)) return "recycler";
  if (craft === "electronics_repair" || /repair/.test(blob)) return "repair";
  if (shop === "computer" || shop === "electronics" || shop === "mobile_phone") return "reseller";
  return null;
}

export function httpUrl(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function osmObjectUrl(type: string | undefined, id: number | undefined): string | null {
  if (!type || id == null || !OSM_TYPES.has(type)) return null;
  return `https://www.openstreetmap.org/${type}/${id}`;
}

function cityFromTags(tags: Record<string, string>): string {
  return tags["addr:city"] || tags["addr:town"] || tags["addr:village"] || tags["addr:suburb"] || "";
}

function addressFromTags(tags: Record<string, string>): string {
  const street = [tags["addr:housenumber"], tags["addr:street"]].filter(Boolean).join(" ");
  const city = cityFromTags(tags);
  const region = [tags["addr:state"], tags["addr:postcode"]].filter(Boolean).join(" ");
  return [street, city, region].filter(Boolean).join(", ");
}

function cityFromNominatim(address: Record<string, string> | undefined): string {
  if (!address) return "";
  return address.city || address.town || address.village || address.suburb || address.hamlet || "";
}

function addressFromNominatim(hit: NominatimHit): string {
  const address = hit.address ?? {};
  const street = [address.house_number, address.road].filter(Boolean).join(" ");
  const city = cityFromNominatim(address);
  const region = [address.state, address.postcode].filter(Boolean).join(" ");
  const line = [street, city, region].filter(Boolean).join(", ");
  if (line) return line;
  const display = hit.display_name?.split(",").slice(0, 4).join(",").trim() ?? "";
  return display;
}

function buyerFromPoint(input: {
  id: string;
  name: string;
  kind: BuyerKind;
  city: string;
  address: string;
  lat: number;
  lng: number;
  website: string | null;
  mapUrl: string | null;
  phone: string | null;
  email: string | null;
}): Buyer {
  const shares = sharesForKind(input.kind);
  return {
    id: input.id,
    name: input.name,
    kind: input.kind,
    city: input.city || "Nearby",
    address: input.address,
    lat: input.lat,
    lng: input.lng,
    website: input.website,
    mapUrl: input.mapUrl,
    phone: input.phone,
    email: input.email,
    source: "openstreetmap",
    ...shares,
  };
}

export function buyerFromOverpass(element: OverpassElement, origin: PlaceOrigin): Buyer | null {
  const tags = element.tags ?? {};
  if (tags.access === "private") return null;
  const name = (tags.name || tags.brand || tags.operator || "").replace(/\s+/g, " ").trim();
  if (name.length < 2) return null;
  const kind = classifyShop(tags, name);
  if (!kind) return null;
  const type = element.type;
  const id = element.id;
  if (!type || id == null || !OSM_TYPES.has(type)) return null;
  const lat = element.lat ?? element.center?.lat;
  const lng = element.lon ?? element.center?.lon;
  if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const miles = distanceMiles(origin.lat, origin.lng, lat, lng);
  if (miles > SHOP_RADIUS_MILES + 1) return null;
  return buyerFromPoint({
    id: `osm-${type}-${id}`,
    name,
    kind,
    city: cityFromTags(tags),
    address: addressFromTags(tags),
    lat,
    lng,
    website: httpUrl(tags.website || tags["contact:website"] || tags.url),
    mapUrl: osmObjectUrl(type, id),
    phone: (tags.phone || tags["contact:phone"] || "").trim() || null,
    email: (tags.email || tags["contact:email"] || "").trim() || null,
  });
}

export function buyerFromNominatim(hit: NominatimHit, origin: PlaceOrigin): Buyer | null {
  const tags: Record<string, string> = { ...(hit.extratags ?? {}) };
  if (hit.category && hit.type) tags[hit.category] = hit.type;
  const name = (hit.name || "").replace(/\s+/g, " ").trim();
  if (name.length < 2) return null;
  const kind = classifyShop(tags, name);
  if (!kind) return null;
  const lat = Number(hit.lat);
  const lng = Number(hit.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const miles = distanceMiles(origin.lat, origin.lng, lat, lng);
  if (miles > SHOP_RADIUS_MILES + 1) return null;
  const type = hit.osm_type === "node" || hit.osm_type === "way" || hit.osm_type === "relation" ? hit.osm_type : undefined;
  return buyerFromPoint({
    id: type && hit.osm_id != null ? `osm-${type}-${hit.osm_id}` : `osm-nominatim-${lat.toFixed(5)}-${lng.toFixed(5)}`,
    name,
    kind,
    city: cityFromNominatim(hit.address),
    address: addressFromNominatim(hit),
    lat,
    lng,
    website: httpUrl(tags.website || tags["contact:website"] || tags.url),
    mapUrl: osmObjectUrl(type, hit.osm_id),
    phone: (tags.phone || tags["contact:phone"] || "").trim() || null,
    email: (tags.email || tags["contact:email"] || "").trim() || null,
  });
}

export function nearestBuyers(buyers: Buyer[], origin: PlaceOrigin, limit = 12): Buyer[] {
  const seen = new Set<string>();
  const unique: Buyer[] = [];
  for (const buyer of buyers) {
    if (seen.has(buyer.id)) continue;
    seen.add(buyer.id);
    unique.push(buyer);
  }
  unique.sort(
    (a, b) =>
      distanceMiles(origin.lat, origin.lng, a.lat, a.lng) -
        distanceMiles(origin.lat, origin.lng, b.lat, b.lng) || a.name.localeCompare(b.name),
  );
  // Keep the nearest of each kind first, so recyclers and repair shops are not
  // crowded out by a cluster of computer stores, then fill by distance.
  const picked: Buyer[] = [];
  const kinds = new Set<string>();
  for (const buyer of unique) {
    if (kinds.has(buyer.kind)) continue;
    kinds.add(buyer.kind);
    picked.push(buyer);
  }
  for (const buyer of unique) {
    if (picked.length >= limit) break;
    if (!picked.includes(buyer)) picked.push(buyer);
  }
  return picked
    .slice(0, limit)
    .sort(
      (a, b) =>
        distanceMiles(origin.lat, origin.lng, a.lat, a.lng) -
          distanceMiles(origin.lat, origin.lng, b.lat, b.lng) || a.name.localeCompare(b.name),
    );
}

/** Reuse a cached shop list for this search, dropping shops outside the stated radius. */
export function directoryForOrigin(cached: PlaceDirectory, origin: PlaceOrigin): PlaceDirectory {
  const buyers =
    cached.source === "openstreetmap"
      ? cached.buyers.filter(
          (buyer) => distanceMiles(origin.lat, origin.lng, buyer.lat, buyer.lng) <= SHOP_RADIUS_MILES,
        )
      : cached.buyers;
  return {
    ...cached,
    origin,
    buyers,
    message:
      cached.source === "sample"
        ? cached.message
        : directoryMessage(buyers.length, origin, cached.provider),
  };
}

export function directoryMessage(count: number, origin: PlaceOrigin, provider: PlaceProvider): string {
  const where = origin.label;
  if (count === 0) {
    return `No electronics recyclers, repair shops, or computer shops were found within ${SHOP_RADIUS_MILES} miles of ${where}.`;
  }
  const shops = count === 1 ? "shop" : "shops";
  if (provider === "nominatim") {
    return `${count} real ${shops} near ${where}, from OpenStreetMap place search. The detailed map query did not respond. Payouts are estimates, not live bids.`;
  }
  return `${count} real ${shops} within ${SHOP_RADIUS_MILES} miles of ${where}, from OpenStreetMap. Payouts are estimates, not live bids.`;
}
