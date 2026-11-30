# Recharge

Turn your school's dead tech into dollars, not landfill.

Recharge is a school e-waste tracker that matches retired devices to refurbishers and turns disposal into revenue. Schools snap a retired device, see a demo resale range and the pounds it keeps out of a landfill, then request an offer from a sample buyer. The point is reuse, a little revenue, and a record of what used to be thrown out.

## What you can do

- Snap a photo (`accept="image/*"` and `capture="environment"` on a phone). The picture is resized in the browser and kept under about 1 MB.
- Identify the device with a vision model through the Vercel AI Gateway. The result fills in type, brand, model, estimated year, condition, and confidence so a person can correct it.
- If `AI_GATEWAY_API_KEY` is missing and Vercel OIDC is not available, or the call fails, the form says why and labels the result a sample estimate. It does not pretend the photo was read.
- See a demo dollar range, a typical weight kept out of the landfill, and the school's running pounds, CO2e, and value.
- Look up real electronics recyclers, repair shops, and computer shops from OpenStreetMap by ZIP, address, or the browser location. If OpenStreetMap does not respond, the map shows fictional sample shops and says so. Request an offer from one. Status moves requested → offered → accepted → picked up → paid. Buyer replies are simulated.
- Read the impact dashboard: pounds diverted, CO2e avoided, devices counted for reuse versus recycling, revenue from accepted and paid offers, and a simple chart over time.

Weights, CO2e, and prices are estimates. The [about page](src/app/about/page.tsx) cites the method.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) with React and TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Vercel AI SDK](https://ai-sdk.dev) (`ai`) and [Zod](https://zod.dev). Structured photo output uses `generateText` with `Output.object()`, which is the current structured-output API. The gateway model string defaults to `google/gemini-2.5-flash`.
- [Supabase](https://supabase.com) for `devices` and `offers`, with a browser fallback
- [Leaflet](https://leafletjs.com/) and OpenStreetMap for the shop map. Shop search uses the public Overpass and Nominatim APIs and needs no key.

If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing or still the placeholders in `.env.example`, devices and offers stay in `localStorage`.

## Setup

Requirements: Node.js 20.9 or newer. The AI SDK itself asks for Node.js 22 or newer when the identify route runs.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You can leave `.env.local` as placeholders and use the in-browser store.

### Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run [`supabase/migrations/20261129230000_create_devices.sql`](supabase/migrations/20261129230000_create_devices.sql) and then [`supabase/migrations/20261129233000_create_offers.sql`](supabase/migrations/20261129233000_create_offers.sql).
3. Copy the project URL and the anon key into `.env.local`.
4. Restart `npm run dev`.

The first two migrations are the open demo. [`supabase/migrations/20261130120000_school_columns_and_rls.sql`](supabase/migrations/20261130120000_school_columns_and_rls.sql) adds brand, model, serial number, year, asset tag, and wipe attestation as real columns, then turns on per-school row-level security. Anonymous clients cannot read or write after that migration. Apply it yourself in the SQL editor. Do not run it against a project that still needs the open demo policies. A signed-in school member can only see rows for their school, and inserts must include that `school_id`.

### Photo identification

```bash
# optional, local only
AI_GATEWAY_API_KEY=your-gateway-key
# optional override
AI_GATEWAY_MODEL=google/gemini-2.5-flash
```

On Vercel, the AI Gateway can authenticate with OIDC when Secure backend access is enabled under Project → Settings → Security. Otherwise set `AI_GATEWAY_API_KEY` in the project environment. Do not commit either secret. Shop lookup does not need an API key.

## Tests

```bash
npm test
```

Vitest covers the demo estimate rules: resale price ranges and sample buyer payouts, device weight, CO2e and impact totals (including an empty log), offer status transitions from requested through paid, and the file-name fallback identifier. Photo compression stays out of this suite because it needs the browser canvas.

## Go live for a real school

The judge demo needs none of this. "Try the 2-minute demo" on the home page loads a fictional school in the browser.

1. Create a new Supabase project. Do not reuse a project that already holds other data.
2. In Authentication → Providers, turn on Email. In URL configuration, set Site URL to the Vercel domain and add `https://your-domain/login` as a redirect URL. Magic links use Supabase's email. For a real inbox volume, add custom SMTP under Authentication → Emails.
3. In the SQL editor, run these files in order. Do not run them from the app.
   - `supabase/migrations/20261129230000_create_devices.sql`
   - `supabase/migrations/20261129233000_create_offers.sql`
   - `supabase/migrations/20261130120000_school_columns_and_rls.sql`
   - `supabase/migrations/20261130210000_accounts_storage_quotes.sql`
4. Confirm the private Storage bucket `device-photos` exists.
5. On Vercel → Project → Settings → Environment Variables, set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Project Settings → API. Never add the service role key.
6. For photo identification, set `AI_GATEWAY_API_KEY`, or enable OIDC under Project → Settings → Security. `AI_GATEWAY_MODEL` is optional.
7. Redeploy. Open Sign in, request a magic link, then create the school and invite staff from the invite page. Logging a device while signed in saves the row, the photo, and the attestation to that school. Request quote downloads a PDF with no serial numbers and opens a mail draft when the listing has an email. Enter the shop's price when it replies. Only a paid, non-demo amount counts as money received.

## Deploy to Vercel

Import this repository. The framework preset is Next.js. Add the `NEXT_PUBLIC_` Supabase variables if the deployed app should share a database. Without them, each visitor gets the browser fallback. For photo identification, set `AI_GATEWAY_API_KEY` or enable OIDC federation. `AI_GATEWAY_MODEL` is optional and defaults to `google/gemini-2.5-flash`.

## AI use

The product calls a vision model, through the Vercel AI Gateway, to guess what is in a device photo. That guess is shown for correction and labeled a demo estimate when the model is not used. Prices, buyer responses, weights, and CO2e are rules and published averages, not model output.

AI coding tools were used to help build this app.
