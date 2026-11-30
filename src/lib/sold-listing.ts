export type ParsedSale = {
  priceUsd: number;
  soldOn: string | null;
  condition: "working" | "damaged" | "parts_only";
  title: string;
};

const MONTHS: Record<string, string> = {
  jan: "01",
  feb: "02",
  mar: "03",
  apr: "04",
  may: "05",
  jun: "06",
  jul: "07",
  aug: "08",
  sep: "09",
  oct: "10",
  nov: "11",
  dec: "12",
};

/**
 * Reads a completed eBay item page. A date is kept only when the sold day
 * and the page's "Last updated" day are the same, so the year is not guessed.
 */
export function parseSoldPage(html: string): ParsedSale | null {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  if (!/this listing sold on/i.test(text)) return null;
  const price = /US\s*\$\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{2})?)/i.exec(text);
  if (!price) return null;
  const title = /<title>([^<]+)<\/title>/i.exec(html)?.[1]?.replace(/\s+\|\s*eBay\s*$/i, "").trim() ?? "";
  const sold = /this listing sold on\s+\w+,\s+([A-Za-z]+)\s+(\d{1,2})\b/i.exec(text);
  const updated = /last updated on\s+([A-Za-z]+)\s+(\d{1,2}),\s+(\d{4})/i.exec(text);
  let soldOn: string | null = null;
  if (sold && updated) {
    const soldMonth = MONTHS[sold[1].slice(0, 3).toLowerCase()];
    const updatedMonth = MONTHS[updated[1].slice(0, 3).toLowerCase()];
    if (soldMonth && soldMonth === updatedMonth && Number(sold[2]) === Number(updated[2])) {
      soldOn = `${updated[3]}-${soldMonth}-${sold[2].padStart(2, "0")}`;
    }
  }
  const condition = /for parts or not working/i.test(text)
    ? "parts_only"
    : /cracked|broken|damaged|needs repair|screen issue|keyboard issue/i.test(text)
      ? "damaged"
      : "working";
  return {
    priceUsd: Number(price[1].replace(/,/g, "")),
    soldOn,
    condition,
    title,
  };
}
