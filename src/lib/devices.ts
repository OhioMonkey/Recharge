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
      notes,
    })
    .select(DEVICE_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return toDevice(data);
}
