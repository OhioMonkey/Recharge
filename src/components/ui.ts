export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

const control =
  "recharge-press inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60";

export const btnPrimary = `${control} min-h-11 bg-forest px-4 py-2.5 text-white hover:bg-moss ${focusRing}`;

export const btnSecondary = `${control} min-h-11 border border-line bg-card px-4 py-2.5 text-ink shadow-sm hover:border-forest/30 hover:bg-forest/5 ${focusRing}`;

export const btnGhost = `${control} min-h-11 bg-transparent px-4 py-2.5 text-ink hover:bg-ink/5 ${focusRing}`;

export const btnAccent = `${control} min-h-11 bg-lime px-4 py-2.5 text-ink hover:bg-[#c6e45a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-forest`;

export const card =
  "recharge-surface rounded-2xl border border-line bg-card shadow-[0_1px_2px_rgba(18,24,22,0.04),0_12px_32px_-20px_rgba(18,24,22,0.28)]";

export const container = "mx-auto w-full max-w-6xl px-5 sm:px-6";

export function inputClass(invalid = false): string {
  return [
    "mt-1.5 w-full scroll-mt-28 rounded-lg border bg-card px-3 py-2.5 text-sm text-ink shadow-sm transition",
    "placeholder:text-muted/80",
    "focus:border-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/30",
    "disabled:cursor-not-allowed disabled:bg-paper disabled:opacity-70",
    invalid ? "border-danger" : "border-line",
  ].join(" ");
}

export function describedBy(
  id: string,
  hasHint: boolean,
  hasError: boolean,
): string | undefined {
  const ids = [
    hasHint ? `${id}-hint` : null,
    hasError ? `${id}-error` : null,
  ].filter(Boolean);
  return ids.length > 0 ? ids.join(" ") : undefined;
}
