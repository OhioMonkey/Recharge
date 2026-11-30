"use client";

import { useEffect, useState } from "react";
import { formatCo2e, formatCurrency, formatPounds } from "@/lib/format";
import { summarizeImpact, type ImpactSummary } from "@/lib/impact";
import { listDevices } from "@/lib/devices";
import { listOffers } from "@/lib/offers";

export function SchoolImpact({
  tone = "paper",
  hiddenWhenEmpty = false,
}: {
  tone?: "paper" | "forest";
  hiddenWhenEmpty?: boolean;
}) {
  const [summary, setSummary] = useState<ImpactSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listDevices(), listOffers()])
      .then(([devices, offers]) => {
        if (!cancelled) setSummary(summarizeImpact(devices, offers));
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const light = tone === "paper";
  const muted = light ? "text-muted" : "text-white/80";
  const value = light ? "text-forest" : "text-lime";

  if (failed) {
    if (hiddenWhenEmpty) return null;
    return (
      <p className={`text-sm ${muted}`} role="status">
        School totals could not be loaded.
      </p>
    );
  }

  if (!summary) {
    if (hiddenWhenEmpty) return null;
    return (
      <div aria-busy="true">
        <p className="sr-only" role="status">
          Checking this school&apos;s log
        </p>
        <div className="recharge-skeleton h-4 w-36 rounded-full" />
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="recharge-skeleton h-16 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (summary.deviceUnits === 0) {
    if (hiddenWhenEmpty) return null;
    return (
      <p className={`max-w-xl text-sm leading-relaxed ${muted}`}>
        Your school&apos;s pounds, dollars, and CO2e show up here after the first
        device is logged. Until then, the figures above are the wider problem,
        not your inventory.
      </p>
    );
  }

  const money =
    summary.revenueDollars > 0
      ? { label: "Demo revenue from accepted offers", value: formatCurrency(summary.revenueDollars) }
      : { label: "Estimated device value", value: formatCurrency(summary.estimatedDollars) };

  return (
    <div>
      <p className={`text-sm font-semibold tracking-[0.14em] uppercase ${light ? "text-moss" : "text-lime"}`}>
        This school so far
      </p>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <dt className={`text-sm ${muted}`}>Estimated pounds diverted</dt>
          <dd className={`mt-1 font-display text-3xl font-semibold tracking-tight ${value}`}>
            {formatPounds(summary.pounds)}
          </dd>
        </div>
        <div>
          <dt className={`text-sm ${muted}`}>{money.label}</dt>
          <dd className={`mt-1 font-display text-3xl font-semibold tracking-tight ${value}`}>
            {money.value}
          </dd>
        </div>
        <div>
          <dt className={`text-sm ${muted}`}>Estimated CO2e avoided</dt>
          <dd className={`mt-1 font-display text-3xl font-semibold tracking-tight ${value}`}>
            {formatCo2e(summary.co2eKg)}
          </dd>
        </div>
      </dl>
      <p className={`mt-3 text-sm leading-relaxed ${muted}`}>
        Typical weights and lifecycle factors, not a scale or a lab test.{" "}
        {summary.reusedUnits} for reuse, {summary.recycledUnits} for recycling.
      </p>
    </div>
  );
}
