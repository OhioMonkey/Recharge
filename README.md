# Recharge

Before a school can recover a dollar from a retired Chromebook, someone has to identify the device, clear the student data, and decide where it goes. Recharge is that record.

A cart sits in a closet. The dollar is still a guess. Recharge turns one batch into a photo, a wipe attestation, nearby pickup listings, and a file the district can keep. Estimates stay estimates. Money received is only a price a shop actually paid.

## Try the demo

No account and no API key.

- Preview of this branch: [recharge-git-cursor-real-shops-and-photo-id-735f-deskside.vercel.app](https://recharge-git-cursor-real-shops-and-photo-id-735f-deskside.vercel.app)
- Or locally: `npm install && npm run dev`, then open [http://localhost:3000](http://localhost:3000)

Press **Try the demo batch**. One sample Chromebook photo opens the log and starts a stopwatch.

1. Confirm the model and the condition. The dollar range updates when you change them.
2. Record that the device was wiped and student accounts were removed.
3. Compare pickup listings. A listing is not a quote until a shop agrees to a price.
4. Export the school record. The PDF and CSV leave serial numbers out. The clock stops.

The validation quote on the home page is blank on purpose. It stays empty until a refurbisher or a school IT lead says it in their own words.

## How it works

- A photo is compressed in the browser. With `AI_GATEWAY_API_KEY` or Vercel OIDC, a vision model suggests the type, brand, and model. Without a key, the form says so and uses the file name, marked uncertain.
- Condition stays blank until a person chooses it. Year changes the estimate. An asset tag stays on the school record and is not shown to a shop.
- Shop search uses OpenStreetMap (Overpass, then Nominatim). It needs no key. If the directory does not respond, the map says the shops are fictional samples.
- A practice request never contacts a shop and never counts as money received. A signed-in school can download a quote request with no serial numbers and open a mail draft when the listing has an email.
- The dashboard separates measured results (devices logged, verified reuse, net payout, time from photo to export) from projected pounds and CO2e.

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
