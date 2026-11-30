import { readFile, writeFile } from "node:fs/promises";
import { parseSoldPage } from "../src/lib/sold-listing.ts";


const file = new URL("../data/market/comps.json", import.meta.url);
const catalog = JSON.parse(await readFile(file, "utf8")) as {
  fetched_at: string;
  sales: {
    id: string;
    source_name: string;
    source_url: string;
    price_usd: number;
    observed_on: string;
    condition: string;
    title: string;
  }[];
};
const today = new Date().toISOString().slice(0, 10);
let updated = 0;
let skipped = 0;

for (const sale of catalog.sales) {
  if (sale.source_name !== "eBay") continue;
  try {
    const response = await fetch(sale.source_url, {
      headers: {
        "User-Agent": "Recharge/1.0 (school device comps; https://recharge-deskside.vercel.app)",
      },
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) {
      skipped += 1;
      console.log(`kept ${sale.id}: HTTP ${response.status}`);
      continue;
    }
    const parsed = parseSoldPage(await response.text());
    if (!parsed?.soldOn) {
      skipped += 1;
      console.log(`kept ${sale.id}: page did not include a dated completed sale`);
      continue;
    }
    sale.price_usd = parsed.priceUsd;
    sale.observed_on = parsed.soldOn;
    sale.condition = parsed.condition;
    if (parsed.title) sale.title = parsed.title;
    updated += 1;
    console.log(`updated ${sale.id}: $${parsed.priceUsd} on ${parsed.soldOn}`);
  } catch (error) {
    skipped += 1;
    console.log(`kept ${sale.id}: ${error instanceof Error ? error.message : "fetch failed"}`);
  }
}

catalog.fetched_at = today;
await writeFile(file, `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Updated ${updated}. Left ${skipped} unchanged because the page could not be read. Nothing was invented.`);
