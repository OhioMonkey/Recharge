export const DEVICE_TYPES = [
  "Charger",
  "Laptop",
  "Tablet",
  "Phone",
  "Monitor",
  "Keyboard",
  "Other",
] as const;

export const DEVICE_CONDITIONS = [
  { value: "working", label: "Working" },
  { value: "damaged", label: "Damaged" },
  { value: "parts_only", label: "For parts" },
  { value: "unknown", label: "Unknown" },
] as const;

export type DeviceCondition = (typeof DEVICE_CONDITIONS)[number]["value"];

export type Device = {
  id: string;
  device_type: string;
  condition: string;
  quantity: number;
  estimated_value: number;
  notes: string | null;
  created_at: string;
  brand?: string | null;
  model?: string | null;
  serial_number?: string | null;
  /** School inventory tag. Never sent on an offer. */
  asset_tag?: string | null;
  estimated_year?: number | null;
  value_low?: number | null;
  value_high?: number | null;
  wiped_attested?: boolean;
  wiped_attested_at?: string | null;
  /** Person who attested that student accounts were removed. */
  wipe_attested_by?: string | null;
  /** Person who approved sending the devices out. */
  disposition_approved_by?: string | null;
  /** Pickup receipt or recycling certificate reference. */
  disposition_reference?: string | null;
  pickup_fee?: number | null;
  other_fee?: number | null;
  photo_path?: string | null;
  /** True when quantity > 1 and staff confirmed one model and condition. */
  uniform_lot?: boolean | null;
};

export type NewDevice = {
  device_type: string;
  condition: string;
  quantity: number;
  estimated_value: number;
  notes?: string | null;
  brand?: string | null;
  model?: string | null;
  serial_number?: string | null;
  asset_tag?: string | null;
  estimated_year?: number | null;
  value_low?: number | null;
  value_high?: number | null;
  wiped_attested?: boolean;
  wiped_attested_at?: string | null;
  wipe_attested_by?: string | null;
  disposition_approved_by?: string | null;
  disposition_reference?: string | null;
  pickup_fee?: number | null;
  other_fee?: number | null;
  uniform_lot?: boolean | null;
};

export const OFFER_STATUSES = [
  "requested",
  "offered",
  "sent",
  "quoted",
  "accepted",
  "picked_up",
  "paid",
] as const;

export type OfferStatus = (typeof OFFER_STATUSES)[number];

export type Offer = {
  id: string;
  device_id: string | null;
  device_type: string;
  brand: string | null;
  model: string | null;
  condition: string;
  quantity: number;
  buyer_id: string;
  buyer_name: string;
  payout: number;
  estimated_value: number;
  status: OfferStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  /** Staff confirmed the devices were wiped before this demo request. */
  wiped_attested?: boolean;
  wiped_attested_at?: string | null;
  /** Every offer in this app is a simulation until a buyer channel exists. */
  simulated?: boolean;
  uniform_lot?: boolean | null;
  contact_email?: string | null;
};

export type NewOffer = {
  device_id?: string | null;
  device_type: string;
  brand?: string | null;
  model?: string | null;
  condition: string;
  quantity: number;
  buyer_id: string;
  buyer_name: string;
  payout: number;
  estimated_value: number;
  notes?: string | null;
  wiped_attested?: boolean;
  wiped_attested_at?: string | null;
  simulated?: boolean;
  uniform_lot?: boolean | null;
  status?: OfferStatus;
  contact_email?: string | null;
};

export function conditionLabel(condition: string): string {
  return (
    DEVICE_CONDITIONS.find((item) => item.value === condition)?.label ??
    condition
  );
}
