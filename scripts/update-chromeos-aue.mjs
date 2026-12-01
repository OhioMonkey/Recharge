// Refreshes src/data/chromeos-aue.json from Google's official
// "Auto Update policy" page, which lists every ChromeOS device and the month
// its automatic updates end. Run: node scripts/update-chromeos-aue.mjs
import { writeFile } from "node:fs/promises";

const SOURCE = "https://support.google.com/chrome/a/answer/6220366?hl=en";
const MONTHS = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };

function text(html) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

const response = await fetch(SOURCE, { headers: { "User-Agent": "Mozilla/5.0 (Recharge AUE refresh)" } });
if (!response.ok) throw new Error(`Google responded ${response.status}`);
const html = await response.text();

const devices = [];
// Each brand is a "zippy" section: the brand name, then a table of products.
for (const section of html.split('class="zippy-wrapper"').slice(1)) {
  const anchor = section.match(/<a class="zippy"[^>]*>([\s\S]*?)<\/a>/);
  const brand = anchor ? text(anchor[1]) : "";
  const table = section.match(/<table[\s\S]*?<\/table>/);
  if (!brand || !table) continue;
  for (const row of table[0].match(/<tr[\s\S]*?<\/tr>/g) ?? []) {
    const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => text(m[1]));
    if (cells.length < 2) continue;
    const date = cells[1].match(/([A-Z][a-z]{2})\w*\s+(\d{4})/);
    if (!date || !MONTHS[date[1]]) continue;
    const updatesUntil = `${date[2]}-${String(MONTHS[date[1]]).padStart(2, "0")}`;
    devices.push({ brand, product: cells[0].replace(/\*/g, "").trim(), updatesUntil });
  }
}

if (devices.length < 500) throw new Error(`Only parsed ${devices.length} devices; the page layout may have changed.`);

const out = { source: SOURCE, retrieved: new Date().toISOString().slice(0, 10), devices };
await writeFile(new URL("../src/data/chromeos-aue.json", import.meta.url), `${JSON.stringify(out, null, 0)}\n`);
console.log(`Wrote ${devices.length} devices from ${new Set(devices.map((d) => d.brand)).size} brands.`);
