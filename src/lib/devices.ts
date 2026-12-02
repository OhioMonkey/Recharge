import { getAccount } from "@/lib/account-store";
import { memberSchoolId, withSchoolId } from "@/lib/school";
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
  brand?: string | null;
  model?: string | null;
  serial_number?: string | null;
  asset_tag?: string | null;
  estimated_year?: number | null;
  value_low?: number | string | null;
  value_high?: number | string | null;
  wiped_attested?: boolean | null;
  wiped_attested_at?: string | null;
  wipe_attested_by?: string | null;
  disposition_approved_by?: string | null;
  disposition_reference?: string | null;
  pickup_fee?: number | string | null;
  other_fee?: number | string | null;
  uniform_lot?: boolean | null;
  photo_path?: string | null;
};

const DEVICE_COLUMNS =
  "id, device_type, condition, quantity, estimated_value, notes, created_at, brand, model, serial_number, asset_tag, estimated_year, value_low, value_high, wiped_attested, wiped_attested_at, wipe_attested_by, disposition_approved_by, disposition_reference, pickup_fee, other_fee, uniform_lot, photo_path";

function toDevice(row: DeviceRow): Device {
  return {
    id: String(row.id),
    device_type: row.device_type,
    condition: row.condition,
    quantity: Number(row.quantity),
    estimated_value: Number(row.estimated_value),
    notes: row.notes,
    created_at: row.created_at,
    brand: row.brand ?? null,
    model: row.model ?? null,
    serial_number: row.serial_number ?? null,
    asset_tag: row.asset_tag ?? null,
    estimated_year: row.estimated_year ?? null,
    value_low: row.value_low == null ? null : Number(row.value_low),
    value_high: row.value_high == null ? null : Number(row.value_high),
    wiped_attested: row.wiped_attested === true,
    wiped_attested_at: row.wiped_attested_at ?? null,
    wipe_attested_by: row.wipe_attested_by ?? null,
    disposition_approved_by: row.disposition_approved_by ?? null,
    disposition_reference: row.disposition_reference ?? null,
    pickup_fee: row.pickup_fee == null ? null : Number(row.pickup_fee),
    other_fee: row.other_fee == null ? null : Number(row.other_fee),
    uniform_lot: row.uniform_lot ?? null,
    photo_path: row.photo_path ?? null,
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
  if (deviceSource() === "supabase") {
    throw new Error("Sample mode is off because this browser is signed in to a school.");
  }
  writeLocal(devices);
}

function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim() ?? "";
  return trimmed ? trimmed : null;
}

function deviceRecord(input: NewDevice) {
  return {
    device_type: input.device_type.trim(),
    condition: input.condition,
    quantity: input.quantity,
    estimated_value: input.estimated_value,
    notes: clean(input.notes),
    brand: clean(input.brand),
    model: clean(input.model),
    serial_number: clean(input.serial_number),
    asset_tag: clean(input.asset_tag),
    estimated_year: input.estimated_year ?? null,
    value_low: input.value_low ?? null,
    value_high: input.value_high ?? null,
    wiped_attested: input.wiped_attested === true,
    wiped_attested_at: input.wiped_attested_at ?? null,
    wipe_attested_by: clean(input.wipe_attested_by),
    disposition_approved_by: clean(input.disposition_approved_by),
    disposition_reference: clean(input.disposition_reference),
    pickup_fee: input.pickup_fee ?? null,
    other_fee: input.other_fee ?? null,
    uniform_lot: input.uniform_lot ?? null,
  };
}

export function deviceSource(): "supabase" | "local" {
  if (!isSupabaseConfigured()) return "local";
  return getAccount().schoolId ? "supabase" : "local";
}

export async function listDevices(): Promise<Device[]> {
  const supabase = getSupabase();
  if (!supabase || deviceSource() === "local") return readLocal();

  const { data, error } = await supabase
    .from("devices")
    .select(DEVICE_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => toDevice(row));
}

export async function addDevice(input: NewDevice): Promise<Device> {
  const record = deviceRecord(input);
  const supabase = getSupabase();

  if (!supabase || deviceSource() === "local") {
    const device: Device = {
      ...record,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    const devices = readLocal();
    writeLocal([device, ...devices]);
    return device;
  }

  const schoolId = await memberSchoolId(supabase);
  const { data, error } = await supabase
    .from("devices")
    .insert(withSchoolId(record, schoolId))
    .select(DEVICE_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return toDevice(data);
}

/** Store the device photo in the school's private bucket. */
export async function uploadDevicePhoto(deviceId: string, file: File): Promise<string> {
  const supabase = getSupabase();
  const schoolId = getAccount().schoolId;
  if (!supabase || !schoolId) throw new Error("Sign in to a school before saving a photo.");
  const path = `${schoolId}/${deviceId}.jpg`;
  const { error } = await supabase.storage.from("device-photos").upload(path, file, {
    upsert: true,
    contentType: file.type || "image/jpeg",
  });
  if (error) throw new Error(error.message);
  const { error: updateError } = await supabase.from("devices").update({ photo_path: path }).eq("id", deviceId);
  if (updateError) throw new Error(updateError.message);
  return path;
}

/** Update attestation and inventory fields on a device that is already logged. */
export async function patchDevice(id: string, patch: Partial<NewDevice>): Promise<Device> {
  const supabase = getSupabase();
  const next = {
    ...(patch.notes !== undefined ? { notes: clean(patch.notes) } : {}),
    ...(patch.brand !== undefined ? { brand: clean(patch.brand) } : {}),
    ...(patch.model !== undefined ? { model: clean(patch.model) } : {}),
    ...(patch.serial_number !== undefined ? { serial_number: clean(patch.serial_number) } : {}),
    ...(patch.asset_tag !== undefined ? { asset_tag: clean(patch.asset_tag) } : {}),
    ...(patch.estimated_year !== undefined ? { estimated_year: patch.estimated_year } : {}),
    ...(patch.wiped_attested !== undefined ? { wiped_attested: patch.wiped_attested === true } : {}),
    ...(patch.wiped_attested_at !== undefined ? { wiped_attested_at: patch.wiped_attested_at } : {}),
    ...(patch.wipe_attested_by !== undefined ? { wipe_attested_by: clean(patch.wipe_attested_by) } : {}),
    ...(patch.disposition_approved_by !== undefined
      ? { disposition_approved_by: clean(patch.disposition_approved_by) }
      : {}),
    ...(patch.disposition_reference !== undefined
      ? { disposition_reference: clean(patch.disposition_reference) }
      : {}),
    ...(patch.pickup_fee !== undefined ? { pickup_fee: patch.pickup_fee } : {}),
    ...(patch.other_fee !== undefined ? { other_fee: patch.other_fee } : {}),
    ...(patch.uniform_lot !== undefined ? { uniform_lot: patch.uniform_lot } : {}),
    ...(patch.value_low !== undefined ? { value_low: patch.value_low } : {}),
    ...(patch.value_high !== undefined ? { value_high: patch.value_high } : {}),
  };

  if (!supabase || deviceSource() === "local") {
    const devices = readLocal();
    const current = devices.find((device) => device.id === id);
    if (!current) throw new Error("That device is no longer in this browser.");
    const updated: Device = { ...current, ...next };
    writeLocal(devices.map((device) => (device.id === id ? updated : device)));
    return updated;
  }

  const { data, error } = await supabase
    .from("devices")
    .update(next)
    .eq("id", id)
    .select(DEVICE_COLUMNS)
    .single();

  if (error) throw new Error(error.message);
  return toDevice(data);
}
