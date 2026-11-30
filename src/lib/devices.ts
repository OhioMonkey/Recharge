import { formatCurrency } from "@/lib/format";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import type { Device, NewDevice } from "@/lib/types";

const STORAGE_KEY = "recharge.devices";

type DeviceRow = {
  id: number | string;
  device_type: string;
  condition: string;
  quantity: number;
  estimated_value: number | string;
  notes: string | null;
  created_at: string;
};

const DEVICE_COLUMNS =
  "id, device_type, condition, quantity, estimated_value, notes, created_at";

function toDevice(row: DeviceRow): Device {
  return {
    id: String(row.id),
    device_type: row.device_type,
    condition: row.condition,
    quantity: Number(row.quantity),
    estimated_value: Number(row.estimated_value),
    notes: row.notes,
    created_at: row.created_at,
  };
}

function readLocal(): Device[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Device[];
  } catch {
    return [];
  }
}

function writeLocal(devices: Device[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
}

export function readStoredDevices(): Device[] {
  return readLocal();
}

export function writeStoredDevices(devices: Device[]) {
  if (typeof window === "undefined") {
    throw new Error("Sample data can only be changed in the browser.");
  }
  if (getSupabase()) {
    throw new Error("Sample mode is off because a school account is connected.");
  }
  writeLocal(devices);
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : null;
}

function composeNotes(input: NewDevice): string | null {
  const user = input.notes?.trim() ?? "";
  const identity = [clean(input.brand), clean(input.model)].filter(Boolean).join(" ");
  const bits = [
    identity,
    clean(input.serial_number) ? `SN ${clean(input.serial_number)}` : "",
    input.value_low != null && input.value_high != null
      ? `Range ${formatCurrency(input.value_low)}–${formatCurrency(input.value_high)}`
      : "",
    input.estimated_year != null ? `Year ${input.estimated_year}` : "",
  ].filter(Boolean);
  const meta = bits.join(" · ");
  if (user && meta) return `${user}\n${meta}`;
  return user || meta || null;
}

export function deviceSource(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}

export async function listDevices(): Promise<Device[]> {
  const supabase = getSupabase();
  if (!supabase) return readLocal();

  const { data, error } = await supabase
    .from("devices")
    .select(DEVICE_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => toDevice(row));
}

export async function addDevice(input: NewDevice): Promise<Device> {
  const notes = input.notes?.trim() ? input.notes.trim() : null;
  const deviceType = input.device_type.trim();
  const supabase = getSupabase();

  if (!supabase) {
    const device: Device = {
      id: crypto.randomUUID(),
      device_type: deviceType,
      condition: input.condition,
      quantity: input.quantity,
      estimated_value: input.estimated_value,
      notes,
      created_at: new Date().toISOString(),
      brand: clean(input.brand),
      model: clean(input.model),
      serial_number: clean(input.serial_number),
      value_low: input.value_low ?? null,
      value_high: input.value_high ?? null,
      estimated_year: input.estimated_year ?? null,
    };
    const devices = readLocal();
    writeLocal([device, ...devices]);
    return device;
  }

  const { data, error } = await supabase
    .from("devices")
    .insert({
      device_type: deviceType,
      condition: input.condition,
      quantity: input.quantity,
      estimated_value: input.estimated_value,
      notes: composeNotes({ ...input, notes }),
    })
    .select(DEVICE_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return toDevice(data);
}
