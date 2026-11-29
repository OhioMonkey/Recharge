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
  value_low?: number | null;
  value_high?: number | null;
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
  value_low?: number | null;
  value_high?: number | null;
};

export function conditionLabel(condition: string): string {
  return (
    DEVICE_CONDITIONS.find((item) => item.value === condition)?.label ??
    condition
  );
}
