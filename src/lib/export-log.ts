import type { Device } from "@/lib/types";

const COLUMNS = [
  "created_at",
  "device_type",
  "brand",
  "model",
  "serial_number",
  "asset_tag",
  "estimated_year",
  "condition",
  "quantity",
  "estimated_value",
  "value_low",
  "value_high",
  "wiped_attested",
  "wipe_attested_by",
  "wiped_attested_at",
  "disposition_approved_by",
  "disposition_reference",
  "uniform_lot",
  "notes",
] as const;

function cell(value: string | number | boolean | null | undefined): string {
  const text = value == null ? "" : String(value);
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** One spreadsheet of the device log. Asset tags stay in this file and are not offered to buyers. */
export function devicesToCsv(devices: Device[]): string {
  const lines = [COLUMNS.join(",")];
  for (const device of devices) {
    lines.push(
      [
        cell(device.created_at),
        cell(device.device_type),
        cell(device.brand),
        cell(device.model),
        cell(device.serial_number),
        cell(device.asset_tag),
        cell(device.estimated_year),
        cell(device.condition),
        cell(device.quantity),
        cell(device.estimated_value),
        cell(device.value_low),
        cell(device.value_high),
        cell(device.wiped_attested === true),
        cell(device.wipe_attested_by),
        cell(device.wiped_attested_at),
        cell(device.disposition_approved_by),
        cell(device.disposition_reference),
        cell(device.uniform_lot),
        cell(device.notes),
      ].join(","),
    );
  }
  return `${lines.join("\n")}\n`;
}

export function downloadDeviceLog(devices: Device[]) {
  const csv = devicesToCsv(devices);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "recharge-log.csv";
  link.click();
  URL.revokeObjectURL(url);
}
