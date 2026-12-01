import { AUE_RETRIEVED, AUE_SOURCE, formatUpdateMonth, type ChromeOsMatch } from "@/lib/device-info";

function yearsAndMonths(months: number): string {
  const total = Math.abs(months);
  const years = Math.floor(total / 12);
  const rest = total % 12;
  const parts = [
    years > 0 ? `${years} yr${years === 1 ? "" : "s"}` : "",
    rest > 0 ? `${rest} mo` : "",
  ].filter(Boolean);
  return parts.join(" ") || "less than a month";
}

const TONE = {
  ended: "border-danger/25 bg-danger-bg",
  "ending-soon": "border-[#e2c14a]/50 bg-[#fdf6dc]",
  supported: "border-forest/20 bg-forest-soft",
} as const;

/**
 * Real facts about the model on the form, from Google's official ChromeOS
 * Auto Update policy list. Shows nothing until a model is typed.
 */
export function DeviceFacts({
  brand,
  model,
  match,
}: {
  brand: string;
  model: string;
  match: ChromeOsMatch | null;
}) {
  const typed = model.trim();
  if (!typed) return null;
  const looksChrome = /chrome/i.test(`${typed} ${match?.product ?? ""}`);

  if (!match) {
    if (!looksChrome) return null;
    return (
      <p className="rounded-xl border border-line bg-card px-4 py-3 text-sm leading-relaxed text-muted" role="status">
        “{[brand.trim(), typed].filter(Boolean).join(" ")}” is not on Google&apos;s update list yet. Pick the exact model
        from the suggestions (add the brand first) to see when its updates end.
      </p>
    );
  }

  const when = formatUpdateMonth(match.updatesUntil);
  const headline =
    match.status === "ended"
      ? `Google ended updates in ${when}`
      : `Google updates it until ${when}`;
  const detail =
    match.status === "ended"
      ? `That was ${yearsAndMonths(match.monthsLeft)} ago. Without security updates a district cannot hand it to students again, so most buyers want it for parts. The estimate is lowered to match.`
      : match.status === "ending-soon"
        ? `Only ${yearsAndMonths(match.monthsLeft)} left. Buyers pay less for a Chromebook close to its cutoff, so the estimate is lowered. Sell it soon.`
        : `${yearsAndMonths(match.monthsLeft)} of updates left, so another school or family can still use it. That keeps the reuse value.`;

  return (
    <div className={`rounded-xl border px-4 py-3 text-sm leading-relaxed text-ink ${TONE[match.status]}`} role="status">
      <p className="text-xs font-semibold tracking-[0.14em] text-moss uppercase">Device facts</p>
      <p className="mt-1 font-semibold">
        {match.brand} {match.product}: {headline}.
      </p>
      <p className="mt-1">{detail}</p>
      {match.alternatives.length > 0 ? (
        <p className="mt-1 text-muted">
          Also matches: {match.alternatives.map((device) => `${device.product} (${formatUpdateMonth(device.updatesUntil)})`).join(", ")}.
        </p>
      ) : null}
      <p className="mt-2 text-xs text-muted">
        Source:{" "}
        <a href={AUE_SOURCE} target="_blank" rel="noreferrer" className="underline underline-offset-2">
          Google ChromeOS Auto Update policy
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        , checked {AUE_RETRIEVED}.
      </p>
    </div>
  );
}
