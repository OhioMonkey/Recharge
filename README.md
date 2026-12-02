# Recharge

Before a school can recover a dollar from a retired Chromebook, someone has to identify the device, clear the student data, and decide where it goes. Recharge is that record.

A cart sits in a closet. The dollar is still a guess. Recharge turns one batch into a photo, a wipe attestation, nearby pickup listings, and a file the district can keep. Estimates stay estimates. Money received is only a price a shop actually paid.

## Try the demo

No account and no API key.

- Live site: [recharge-deskside.vercel.app](https://recharge-deskside.vercel.app)
- Or locally: `npm install && npm run dev`, then open [http://localhost:3000](http://localhost:3000)

Press **Try the demo batch**. One sample Chromebook photo opens the log and starts a stopwatch.

1. Confirm the model and the condition. A dollar range appears only when completed sales for that model are on file.
2. Record that the device was wiped and student accounts were removed.
3. Compare pickup listings. A listing is not a quote until a shop agrees to a price.
4. Export the school record. The PDF and CSV leave serial numbers out. The clock stops.

The validation quote on the home page is blank on purpose. It stays empty until a refurbisher or a school IT lead says it in their own words.

## Screenshots

Local run, with `.env.local` still the placeholders from `.env.example`, so the log stays in the browser.

![Homepage. The headline is "$5,028 is still in the closet," next to the demo Chromebook preview.](docs/screenshots/homepage-desktop.webp)

Homepage, about 1280 pixels wide.

![Estimate step for the sample Dell Chromebook 3100. One completed sale at $19.99, price confidence low.](docs/screenshots/demo-batch-estimate.webp)

After pressing Try the demo batch. The range is the one sale on file, and the confidence is low.

![Dashboard after the school-record export. One device logged, time to export 2 seconds, and a working Dell Chromebook 3100 on the list.](docs/screenshots/dashboard-after-export.webp)

The dashboard after the PDF and CSV school record left the browser. The clock on this run stopped at 2 seconds.

![Homepage at phone width. The headline and Try the demo batch button are stacked.](docs/screenshots/homepage-phone.webp)

The same homepage at about 390 pixels wide.

## How it works

- A photo is compressed in the browser. With `AI_GATEWAY_API_KEY` or Vercel OIDC, a vision model suggests the type, brand, and model. Without a key, the form says so and uses the file name, marked uncertain.
- Condition stays blank until a person chooses it. An asset tag stays on the school record and is not shown to a shop.
- A resale range is the 25th, median, and 75th percentile of completed sales in `data/market/comps.json` for that model and condition, inside 90 days of the catalog date. The screen shows the count, the source link, and a price confidence of high, medium, or low. One or a few sales stay low confidence. If nothing matches, the screen says no sales are on file. It does not invent a dollar figure. Buyer offers are a separate list. Shop pins stay listings until that shop publishes a price.
- Weight on the estimate is a manufacturer spec for one configuration, with the spec URL. If the model is not in the file, no batch weight is shown. The dashboard's pounds and CO2e stay labeled as projections.
- Shop search uses OpenStreetMap (Overpass, then Nominatim). It needs no key. The map stays empty until a place is chosen, and it lists real shops within 15 miles. Shop pins do not show an invented price.
- A practice request never contacts a shop and never counts as money received. A signed-in school can download a quote request with no serial numbers and open a mail draft when the listing has an email.
- The dashboard separates measured results (devices logged, verified reuse, net payout, time from photo to export) from projected pounds and CO2e.

## Prices and weights

The checked file is `data/market/comps.json`, with `fetched_at` of 2026-11-30.

Resale comps, each a completed eBay listing whose sold day matches the page's "Last updated" day so the year is printed on the page, not guessed:

- Dell Chromebook 3100, used, no charger, US $19.99 on 2026-10-22. https://www.ebay.com/itm/318925927874
- ASUS Chromebook CX15, used, US $69.99 on 2026-10-09. https://www.ebay.com/itm/366706660229
- Apple MacBook Air 13-inch M5, open box, US $1,250 on 2026-09-04. https://www.ebay.com/itm/137652366557

No buyback page stated a price without a quote form, so that list is empty.

Spec weights:

- Dell Chromebook 3100 Wi-Fi, 2.85 lb. https://dl.dell.com/topicspdf/chromebook-11-3100-laptop_owners-manual3_en-us.pdf
- Lenovo 100e Chromebook 2nd Gen, about 2.67 lb. https://psref.lenovo.com/syspool/Sys/PDF/Lenovo/Lenovo_100e_Chromebook_2nd_Gen/Lenovo_100e_Chromebook_2nd_Gen_Spec.pdf
- iPad (9th generation) Wi-Fi, 1.07 lb. https://support.apple.com/en-us/111898
- MacBook Air (M1, 2020), 2.8 lb. https://support.apple.com/en-us/111883

Refresh with `node --experimental-strip-types scripts/refresh-market.mts`. If eBay or a spec page does not load, that record is left as it was. The script does not fill a gap with a made-up price.

## Sign-in

The email link returns to `/auth/callback`. That GET does not use the one-time code, because mail scanners open links. The person presses Finish sign-in, or enters the 6-digit code from the email. The code works when the link opens in another browser.

On Vercel, set `NEXT_PUBLIC_SITE_URL` to `https://recharge-deskside.vercel.app` and `NEXT_PUBLIC_VERCEL_ENV` to `production` so a production build cannot email a localhost link.

In the Supabase dashboard:

1. Authentication → URL configuration → Site URL: `https://recharge-deskside.vercel.app`
2. Redirect URLs, add `https://recharge-deskside.vercel.app/auth/callback` and `https://recharge-deskside.vercel.app/login`
3. Authentication → Emails → Magic Link template. Include both the code and a link that does not depend on the browser that requested the email:

```html
<p>Enter this code: {{ .Token }}</p>
<p><a href="{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=email">Sign in</a></p>
```

## Impact

One school. One refurbisher. One retired batch.

Measured: how many devices were logged, how many working devices a shop picked up or paid for, the net payout after a fee the school entered, and the stopwatch from the first photo to the export. The comparison with a spreadsheet uses a 15-minute planning assumption, not a study.

Projected: typical weights and published averages for waste diverted and CO2e avoided. Those figures are labeled as projections.

This is aimed at the Arbiter Hacks v1 theme track, Rethinking Waste. The criteria are impact on the waste problem (35%), technical execution (25%), feasibility (20%), and presentation and demo clarity (20%). The demo is the one-minute batch. The production path is a school account, a private photo, and a quote a real shop can answer.

## Go live for a real school

The demo needs none of this.

1. Create a new Supabase project. Do not reuse a project that already holds other data.
2. In Authentication → Providers, turn on Email. Set the Site URL to the Vercel domain and add `https://your-domain/login` as a redirect URL. For a real inbox, add custom SMTP under Authentication → Emails.
3. In the SQL editor, run these files in order. Do not run them from the app.
   - `supabase/migrations/20261129230000_create_devices.sql`
   - `supabase/migrations/20261129233000_create_offers.sql`
   - `supabase/migrations/20261130120000_school_columns_and_rls.sql`
   - `supabase/migrations/20261130210000_accounts_storage_quotes.sql`
4. Confirm the private Storage bucket `device-photos` exists. Anonymous clients cannot read or write it.
5. On Vercel → Project → Settings → Environment Variables, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Project Settings → API. Never add the service role key.
6. For photo identification, set `AI_GATEWAY_API_KEY`, or enable OIDC under Project → Settings → Security. `AI_GATEWAY_MODEL` is optional and defaults to `google/gemini-2.5-flash`.
7. Redeploy. Open Sign in, request a magic link, create the school, and invite staff. A device saved while signed in, including the photo and the wipe attestation, belongs to that school. Enter the shop's price when it replies. Only a paid, non-demo amount counts as money received.

Shop lookup does not need an API key.

## Tech

Next.js (App Router), React, TypeScript, Tailwind CSS, the Vercel AI SDK with Zod, Supabase, and Leaflet. Photo identification uses `generateText` with `Output.object()`. Weights, prices, and CO2e are rules and published averages. The [about page](src/app/about/page.tsx) cites the method.

```bash
npm install
cp .env.example .env.local
npm run dev
npm test
```

Node.js 20.9 or newer. The AI SDK asks for Node.js 22 or newer when the identify route runs. Leave `.env.local` as the placeholders in `.env.example` and the log stays in the browser.

AI coding tools were used to help build this app. The product calls a vision model only to suggest what is in a photo. A person corrects that suggestion.
