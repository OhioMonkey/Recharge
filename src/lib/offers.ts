import { deviceSource } from "@/lib/devices";
import { memberSchoolId, withSchoolId } from "@/lib/school";
import { getSupabase } from "@/lib/supabase";
import {
  OFFER_STATUSES,
  type NewOffer,
  type Offer,
  type OfferStatus,
} from "@/lib/types";

const STORAGE_KEY = "recharge.offers";

const OFFER_COLUMNS =
  "id, device_id, device_type, brand, model, condition, quantity, buyer_id, buyer_name, payout, estimated_value, status, notes, created_at, updated_at, wiped_attested, wiped_attested_at, simulated, uniform_lot, contact_email";

type OfferRow = {
  id: number | string;
  device_id: string | null;
  device_type: string;
  brand: string | null;
  model: string | null;
  condition: string;
  quantity: number;
  buyer_id: string;
  buyer_name: string;
  payout: number | string;
  estimated_value: number | string;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
  wiped_attested?: boolean | null;
  wiped_attested_at?: string | null;
  simulated?: boolean | null;
  uniform_lot?: boolean | null;
  contact_email?: string | null;
};

const NEXT_STATUS: Record<OfferStatus, OfferStatus | null> = {
  requested: "offered",
  offered: "accepted",
  sent: "quoted",
  quoted: "accepted",
  accepted: "picked_up",
  picked_up: "paid",
  paid: null,
};

export function offerSource(): "supabase" | "local" {
  return deviceSource();
}

export function nextOfferStatus(status: OfferStatus): OfferStatus | null {
  return NEXT_STATUS[status];
}

export function offerStatusLabel(status: string): string {
  switch (status) {
    case "requested":
      return "Requested";
    case "offered":
      return "Offered";
    case "sent":
      return "Sent";
    case "quoted":
      return "Quoted";
    case "accepted":
      return "Accepted";
    case "picked_up":
      return "Picked up";
    case "paid":
      return "Paid";
    default:
      return status;
  }
}

export function offerActionLabel(status: OfferStatus): string | null {
  switch (status) {
    case "requested":
      return "Simulate buyer response";
    case "offered":
      return "Simulate accept";
    case "sent":
      return "Record the shop's quote";
    case "quoted":
      return "Accept quote";
    case "accepted":
      return "Mark picked up";
    case "picked_up":
      return "Mark paid";
    default:
      return null;
  }
}

export function isOfferStatus(value: string): value is OfferStatus {
  return (OFFER_STATUSES as readonly string[]).includes(value);
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : null;
}

function toOffer(row: OfferRow): Offer {
  const status = isOfferStatus(row.status) ? row.status : "requested";
  return {
    id: String(row.id),
    device_id: row.device_id,
    device_type: row.device_type,
    brand: row.brand,
    model: row.model,
    condition: row.condition,
    quantity: Number(row.quantity),
    buyer_id: row.buyer_id,
    buyer_name: row.buyer_name,
    payout: Number(row.payout),
    estimated_value: Number(row.estimated_value),
    status,
    notes: row.notes,
    created_at: row.created_at,
    updated_at: row.updated_at,
    wiped_attested: row.wiped_attested === true,
    wiped_attested_at: row.wiped_attested_at ?? null,
    simulated: row.simulated !== false,
    uniform_lot: row.uniform_lot ?? null,
    contact_email: row.contact_email ?? null,
  };
}

function readLocal(): Offer[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Offer[];
  } catch {
    return [];
  }
}

function writeLocal(offers: Offer[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(offers));
}

export function readStoredOffers(): Offer[] {
  return readLocal();
}

export function writeStoredOffers(offers: Offer[]) {
  if (typeof window === "undefined") {
    throw new Error("Sample data can only be changed in the browser.");
  }
  if (deviceSource() === "supabase") {
    throw new Error("Sample mode is off because this browser is signed in to a school.");
  }
  writeLocal(offers);
}

export async function listOffers(): Promise<Offer[]> {
  const supabase = getSupabase();
  if (!supabase || deviceSource() === "local") {
    return readLocal().sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  const { data, error } = await supabase
    .from("offers")
    .select(OFFER_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => toOffer(row));
}

/** Buyer-facing offer fields. Serial numbers never travel with an offer. */
export function publicOfferFields<T extends NewOffer & { serial_number?: string | null }>(
  input: T,
): Omit<T, "serial_number"> {
  const rest = { ...input };
  delete rest.serial_number;
  return rest;
}

export async function addOffer(input: NewOffer): Promise<Offer> {
  const now = new Date().toISOString();
  const supabase = getSupabase();
  const safe = publicOfferFields(input);
  const record = {
    device_id: safe.device_id ?? null,
    device_type: safe.device_type.trim(),
    brand: clean(safe.brand),
    model: clean(safe.model),
    condition: safe.condition,
    quantity: safe.quantity,
    buyer_id: safe.buyer_id,
    buyer_name: safe.buyer_name,
    payout: safe.payout,
    estimated_value: safe.estimated_value,
    status: safe.status ?? "requested",
    contact_email: clean(safe.contact_email),
    notes: clean(safe.notes),
    wiped_attested: safe.wiped_attested === true,
    wiped_attested_at: safe.wiped_attested_at ?? null,
    simulated: safe.simulated !== false,
    uniform_lot: safe.uniform_lot ?? null,
  };

  if (!supabase || deviceSource() === "local") {
    const offer: Offer = {
      ...record,
      id: crypto.randomUUID(),
      created_at: now,
      updated_at: now,
    };
    writeLocal([offer, ...readLocal()]);
    return offer;
  }

  const schoolId = await memberSchoolId(supabase);
  const { data, error } = await supabase
    .from("offers")
    .insert(withSchoolId(record, schoolId))
    .select(OFFER_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return toOffer(data);
}

export async function advanceOffer(id: string): Promise<Offer> {
  const supabase = getSupabase();

  if (!supabase || deviceSource() === "local") {
    const offers = readLocal();
    const current = offers.find((offer) => offer.id === id);
    if (!current) throw new Error("That offer is no longer in this browser.");
    const next = nextOfferStatus(current.status);
    if (!next) throw new Error("This offer is already paid.");
    const updated: Offer = { ...current, status: next, updated_at: new Date().toISOString() };
    writeLocal(offers.map((offer) => (offer.id === id ? updated : offer)));
    return updated;
  }

  const { data: current, error } = await supabase
    .from("offers")
    .select(OFFER_COLUMNS)
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  const offer = toOffer(current);
  const next = nextOfferStatus(offer.status);
  if (!next) throw new Error("This offer is already paid.");

  const { data, error: updateError } = await supabase
    .from("offers")
    .update({ status: next, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select(OFFER_COLUMNS)
    .single();

  if (updateError) throw new Error(updateError.message);
  return toOffer(data);
}

/** Record the amount a shop actually quoted. This is not money received yet. */
export async function setOfferQuote(id: string, amount: number): Promise<Offer> {
  if (!Number.isFinite(amount) || amount < 0) throw new Error("Enter the amount the shop quoted.");
  const now = new Date().toISOString();
  const supabase = getSupabase();
  if (!supabase || deviceSource() === "local") {
    const offers = readLocal();
    const current = offers.find((offer) => offer.id === id);
    if (!current) throw new Error("That offer is no longer in this browser.");
    if (current.status !== "sent") throw new Error("Record a quote only after the request is sent.");
    const updated: Offer = { ...current, status: "quoted", payout: amount, updated_at: now };
    writeLocal(offers.map((offer) => (offer.id === id ? updated : offer)));
    return updated;
  }
  const { data, error } = await supabase
    .from("offers")
    .update({ status: "quoted", payout: amount, updated_at: now })
    .eq("id", id)
    .select(OFFER_COLUMNS)
    .single();
  if (error) throw new Error(error.message);
  return toOffer(data);
}
