export function formatCurrency(value: number): string {
  const cents = Math.round(Math.abs(value) * 100) % 100;
  const hasCents = cents !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  }).format(value);
}

export function formatRange(low: number, high: number): string {
  return `${formatCurrency(low)}–${formatCurrency(high)}`;
}

export function formatMiles(miles: number): string {
  return `${miles.toFixed(1)} mi`;
}

export function formatPounds(pounds: number): string {
  const abs = Math.abs(pounds);
  const digits = abs >= 20 || Math.abs(abs - Math.round(abs)) < 0.05 ? 0 : 1;
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(pounds);
  return `${formatted} lb`;
}

export function formatCo2e(kg: number): string {
  if (kg >= 1000) {
    const tonnes = new Intl.NumberFormat("en-US", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }).format(kg / 1000);
    return `${tonnes} t CO2e`;
  }
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(kg)} kg CO2e`;
}

export function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
