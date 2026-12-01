"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/logo";
import { SampleSchoolActions } from "@/components/sample-school-actions";
import { btnPrimary, card } from "@/components/ui";
import { ImpactChart } from "@/components/impact-chart";
import { SPREADSHEET_MINUTES, minutesSavedAgainstSpreadsheet } from "@/lib/batch-timer";
import { useLastBatchSeconds } from "@/lib/use-batch-timer";
import { deviceSource, listDevices } from "@/lib/devices";
import { formatCo2e, formatCurrency, formatPounds, formatRange, formatWhen } from "@/lib/format";
import { cumulativeImpact, measuredResults, summarizeImpact, type ImpactSummary } from "@/lib/impact";
import { listOffers } from "@/lib/offers";
import { SAMPLE_MODE_NOTE } from "@/lib/sample-mode";
import { SAMPLE_SCHOOL_NAME, containsSampleSchool, type SampleSchoolData } from "@/lib/sample-school";
import { conditionLabel, type Device, type Offer } from "@/lib/types";

function MeasuredRow({ devices, offers }: { devices: Device[]; offers: Offer[] }) {
  const measured = measuredResults(devices, offers);
  const seconds = useLastBatchSeconds();
  return (
    <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Stat label="Devices logged" value={String(measured.devicesLogged)} hint="Rows in this log." />
      <Stat
        label="Verified reuse"
        value={String(measured.verifiedReuseUnits)}
        hint="Working units a shop picked up or paid for. Demo offers are excluded."
      />
      <Stat
        label="Net payout"
        value={formatCurrency(measured.netPayout)}
        hint="Paid amounts, minus a fee only when one was entered."
      />
      <Stat
        label="Time to export"
        value={seconds ? `${seconds}s` : "—"}
        hint={
          seconds
            ? `About ${minutesSavedAgainstSpreadsheet(seconds)} min versus a ${SPREADSHEET_MINUTES}-minute spreadsheet assumption.`
            : `Clock runs from the first photo to the school record. Spreadsheet assumption: ${SPREADSHEET_MINUTES} minutes.`
        }
      />
    </dl>
  );
}

function deviceTitle(device: Device): string {
  const name = [device.brand, device.model]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(" ");
  return name ? `${device.device_type} · ${name}` : device.device_type;
}

function deviceMeta(device: Device): string {
  const serial = device.serial_number?.trim();
  return [
    conditionLabel(device.condition),
    device.estimated_year ? `Around ${device.estimated_year}` : null,
    serial ? `SN ${serial}` : null,
    device.asset_tag?.trim() ? `Asset ${device.asset_tag.trim()}` : null,
    device.notes?.trim().replace(/\s+/g, " ") || null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function deviceValue(device: Device): string {
  if (device.value_low != null && device.value_high != null) {
    if (device.value_low === 0 && device.value_high === 0) return "No sales on file";
    return formatRange(device.value_low, device.value_high);
  }
  return formatCurrency(device.estimated_value);
}

export function DeviceDashboard() {
  const source = deviceSource();
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [offerNote, setOfferNote] = useState<string | null>(null);

  function applyStored(next: SampleSchoolData) {
    setDevices(next.devices);
    setOffers(next.offers);
    setError(null);
    setOfferNote(null);
  }

  useEffect(() => {
    let cancelled = false;
    listDevices()
      .then((rows) => {
        if (!cancelled) setDevices(rows);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setDevices([]);
        setError(caught instanceof Error ? caught.message : "Could not load devices.");
      });
    listOffers()
      .then((rows) => {
        if (!cancelled) setOffers(rows);
      })
      .catch(() => {
        if (!cancelled) setOfferNote("Offers could not be loaded, so revenue may be incomplete.");
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const rows = devices ?? [];
  const impact: ImpactSummary = summarizeImpact(rows, offers);
  const series = cumulativeImpact(rows);
  const sampleLoaded = containsSampleSchool(rows, offers);
  const banner =
    source === "supabase"
      ? "Connected to Supabase. New devices are saved to the devices table."
      : sampleLoaded
        ? `${SAMPLE_MODE_NOTE} These figures use fictional ${SAMPLE_SCHOOL_NAME} data.`
        : SAMPLE_MODE_NOTE;

  if (devices === null) {
    return (
      <div className="mt-8 space-y-6" aria-busy="true">
        <p className="sr-only">Loading devices</p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className={`${card} recharge-skeleton h-28`}
            />
          ))}
        </div>
        <div className={`${card} recharge-skeleton h-48`} />
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-card px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-muted">{banner}</p>
        {source === "local" && sampleLoaded ? (
          <SampleSchoolActions intent="clear" onDone={applyStored} />
        ) : null}
      </div>

      <h2 className="font-display text-2xl font-semibold text-ink">Measured</h2>
      <MeasuredRow devices={rows} offers={offers} />
      <h2 className="font-display text-2xl font-semibold text-ink">Projected</h2>
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat
          label="Pounds diverted"
          value={formatPounds(impact.pounds)}
          hint="Typical weights. A projection, not a scale."
          emphasis
        />
        <Stat
          label="CO2e avoided"
          value={formatCo2e(impact.co2eKg)}
          hint="Reuse counts more than recycling."
        />
        <Stat
          label="Money received"
          value={formatCurrency(impact.revenueDollars)}
          hint="Paid amounts from a real receipt. Demo payouts are not included."
        />
        <Stat
          label="Estimated value"
          value={formatCurrency(impact.estimatedDollars)}
          hint="Sum of range midpoints"
        />
      </dl>
      <p className="text-sm leading-relaxed text-muted">
        {impact.reusedUnits} devices counted for reuse, {impact.recycledUnits} for
        recycling. Working condition is reuse. Damaged, parts, and unknown are
        recycling. These are estimates, not a scale or a lab test.
      </p>
      {offerNote ? <p className="text-sm text-muted">{offerNote}</p> : null}
      <div className={`${card} overflow-hidden`}>
        <h2 className="px-5 pt-5 font-display text-xl font-semibold text-ink">
          Pounds over time
        </h2>
        <ImpactChart points={series} />
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-danger/20 bg-danger-bg px-3 py-2 text-sm text-danger"
        >
          {error}
        </p>
      ) : null}

      {rows.length === 0 && !error ? (
        <div className={`${card} px-6 py-14 text-center`}>
          <div className="mx-auto w-fit">
            <Logo wordmark={false} decorative markSize={48} />
          </div>
          <h2 className="mt-5 font-display text-2xl font-semibold text-ink">
            Nothing logged yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-muted">
            Nothing is here yet. Log a device, or load the judge demo. A signed-in school
            keeps this list in its own account instead of this browser.
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/log" className={btnPrimary}>
              Log a device
            </Link>
            {source === "local" ? (
              <SampleSchoolActions intent="load" onDone={applyStored} />
            ) : null}
          </div>
          {source === "local" ? (
            <p className="mx-auto mt-3 max-w-md text-sm text-muted">
              Loads six fictional devices and offers for {SAMPLE_SCHOOL_NAME}, stored only in this browser.
            </p>
          ) : null}
        </div>
      ) : null}

      {rows.length > 0 ? (
        <>
          <ul className="space-y-3 sm:hidden">
            {rows.map((device) => (
              <li key={device.id} className={`${card} px-4 py-4`}>
                <p className="font-semibold text-ink">{deviceTitle(device)}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {deviceMeta(device)}
                </p>
                <div className="mt-3 flex items-end justify-between gap-3 text-sm">
                  <p>
                    <span className="text-muted">Qty </span>
                    <span className="font-medium tabular-nums">{device.quantity}</span>
                  </p>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums text-ink">
                      {deviceValue(device)}
                    </p>
                    <time dateTime={device.created_at} className="text-muted">
                      {formatWhen(device.created_at)}
                    </time>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className={`${card} hidden overflow-x-auto sm:block`}>
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">Logged devices</caption>
              <thead className="border-b border-line text-muted">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Device
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Qty
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Value
                  </th>
                  <th scope="col" className="px-5 py-3 font-medium">
                    Logged
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((device) => (
                  <tr key={device.id} className="border-b border-line last:border-0">
                    <th scope="row" className="px-5 py-4 font-medium text-ink">
                      <span className="block">{deviceTitle(device)}</span>
                      <span className="mt-1 block font-normal text-muted">
                        {deviceMeta(device)}
                      </span>
                    </th>
                    <td className="px-4 py-4 tabular-nums">{device.quantity}</td>
                    <td className="px-4 py-4 font-semibold tabular-nums">
                      {deviceValue(device)}
                    </td>
                    <td className="px-5 py-4 text-muted">
                      <time dateTime={device.created_at}>
                        {formatWhen(device.created_at)}
                      </time>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  emphasis = false,
}: {
  label: string;
  value: string;
  hint?: string;
  emphasis?: boolean;
}) {
  if (emphasis) {
    return (
      <div className="rounded-2xl bg-forest px-5 py-4 text-white shadow-sm">
        <dt className="text-sm text-white/80">{label}</dt>
        <dd className="mt-2 font-display text-3xl font-semibold tracking-tight text-lime tabular-nums">
          {value}
        </dd>
        {hint ? <p className="mt-1 text-xs text-white/90">{hint}</p> : null}
      </div>
    );
  }

  return (
    <div className={`${card} px-5 py-4`}>
      <dt className="text-sm font-medium text-muted">{label}</dt>
      <dd className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink tabular-nums">
        {value}
      </dd>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
