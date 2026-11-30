"use client";

import { useEffect, useState } from "react";
import { card } from "@/components/ui";
import { SPREADSHEET_MINUTES, minutesSavedAgainstSpreadsheet } from "@/lib/batch-timer";
import { useLastBatchSeconds } from "@/lib/use-batch-timer";
import { listDevices } from "@/lib/devices";
import { formatCurrency, formatCo2e, formatPounds } from "@/lib/format";
import { measuredResults, summarizeImpact } from "@/lib/impact";
import { listOffers } from "@/lib/offers";

export function MeasuredPanel() {
  const [logged, setLogged] = useState(0);
  const [verified, setVerified] = useState(0);
  const [net, setNet] = useState(0);
  const [pounds, setPounds] = useState(0);
  const [co2, setCo2] = useState(0);
  const seconds = useLastBatchSeconds();

  useEffect(() => {
    let cancelled = false;
    Promise.all([listDevices(), listOffers()])
      .then(([devices, offers]) => {
        if (cancelled) return;
        const measured = measuredResults(devices, offers);
        const projected = summarizeImpact(devices, offers);
        setLogged(measured.devicesLogged);
        setVerified(measured.verifiedReuseUnits);
        setNet(measured.netPayout);
        setPounds(projected.pounds);
        setCo2(projected.co2eKg);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mt-8 grid gap-4 lg:grid-cols-2">
      <div className={`${card} p-5`}>
        <h3 className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">Measured</h3>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-muted">Devices logged</dt>
            <dd className="mt-1 font-display text-3xl font-semibold text-ink">{logged}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Verified reuse</dt>
            <dd className="mt-1 font-display text-3xl font-semibold text-ink">{verified}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Net payout</dt>
            <dd className="mt-1 font-display text-3xl font-semibold text-ink">{formatCurrency(net)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Verified reuse is working devices a shop actually picked up or paid for. Net payout subtracts a pickup or
          other fee only when that fee was entered. Demo payouts stay at zero.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-ink">
          {seconds
            ? `Last batch: ${seconds} seconds from the first photo to the export. Against a ${SPREADSHEET_MINUTES}-minute spreadsheet assumption, that is about ${minutesSavedAgainstSpreadsheet(seconds)} minutes. The spreadsheet number is a planning assumption, not a study.`
            : `No batch has been timed yet. The clock starts when a photo is chosen and stops at the school record. A spreadsheet of the same fields is assumed at ${SPREADSHEET_MINUTES} minutes.`}
        </p>
      </div>
      <div className={`${card} p-5`}>
        <h3 className="text-sm font-semibold tracking-[0.14em] text-moss uppercase">Projected</h3>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-muted">Waste diversion</dt>
            <dd className="mt-1 font-display text-3xl font-semibold text-ink">{formatPounds(pounds)}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">CO2e avoided</dt>
            <dd className="mt-1 font-display text-3xl font-semibold text-ink">{formatCo2e(co2)}</dd>
          </div>
        </dl>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Typical weights and published averages. Not a scale reading and not a lab test.
        </p>
      </div>
    </div>
  );
}
