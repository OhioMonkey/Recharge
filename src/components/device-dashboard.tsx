"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { deviceSource, listDevices } from "@/lib/devices";
import { formatCurrency, formatWhen } from "@/lib/format";
import { conditionLabel, type Device } from "@/lib/types";

export function DeviceDashboard() {
  const source = deviceSource();
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listDevices()
      .then((rows) => {
        if (!cancelled) setDevices(rows);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setDevices([]);
        setError(
          caught instanceof Error ? caught.message : "Could not load devices.",
        );
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rows = devices ?? [];
  const totalValue = rows.reduce((sum, device) => sum + device.estimated_value, 0);
  const totalUnits = rows.reduce((sum, device) => sum + device.quantity, 0);

  return (
    <div className="mt-8 space-y-6">
      <p className="rounded-2xl border border-line bg-card px-4 py-3 text-sm text-muted">
        {source === "supabase"
          ? "Connected to Supabase. New devices are saved to the devices table."
          : "Demo mode. Supabase is not configured, so devices stay in this browser."}
      </p>

      <dl className="grid gap-4 sm:grid-cols-3">
        <Stat label="Logged entries" value={devices === null ? "—" : String(rows.length)} />
        <Stat label="Devices" value={devices === null ? "—" : String(totalUnits)} />
        <Stat
          label="Estimated value"
          value={devices === null ? "—" : formatCurrency(totalValue)}
        />
      </dl>

      {error ? (
        <p role="alert" className="rounded-xl bg-clay/10 px-3 py-2 text-sm text-clay">
          {error}
        </p>
      ) : null}

      {devices === null ? (
        <p className="text-muted">Loading devices…</p>
      ) : rows.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line bg-card px-6 py-12 text-center">
          <p className="font-display text-2xl font-semibold">Nothing logged yet.</p>
          <p className="mx-auto mt-2 max-w-md text-muted">
            Add the first charger, laptop, or tablet the school is done with.
          </p>
          <Link
            href="/log"
            className="mt-6 inline-flex rounded-full bg-forest px-5 py-2.5 text-sm font-semibold text-lime hover:bg-moss"
          >
            Log a device
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-card">
          {rows.map((device) => (
            <li
              key={device.id}
              className="grid gap-2 px-5 py-4 sm:grid-cols-[minmax(0,1.4fr)_auto_auto] sm:items-center sm:gap-6"
            >
              <div className="min-w-0">
                <p className="font-medium">{device.device_type}</p>
                <p className="truncate text-sm text-muted">
                  {conditionLabel(device.condition)}
                  {device.notes ? ` · ${device.notes}` : ""}
                </p>
              </div>
              <p className="text-sm text-ink">
                <span className="text-muted">Qty </span>
                {device.quantity}
              </p>
              <div className="text-left sm:text-right">
                <p className="font-medium tabular-nums">
                  {formatCurrency(device.estimated_value)}
                </p>
                <time
                  dateTime={device.created_at}
                  className="text-sm text-muted"
                >
                  {formatWhen(device.created_at)}
                </time>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-line bg-card px-5 py-4">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-display text-3xl font-semibold tabular-nums">
        {value}
      </dd>
    </div>
  );
}
