# Recharge

Turn your school's dead tech into dollars, not landfill.

Recharge is a school e-waste tracker that matches retired devices to refurbishers and turns disposal into revenue. Schools snap a retired device, see a demo resale range and the pounds it keeps out of a landfill, then request an offer from a sample buyer. The point is reuse, a little revenue, and a record of what used to be thrown out.

## What you can do

- Snap a photo (`accept="image/*"` and `capture="environment"` on a phone). The picture is resized in the browser and kept under about 1 MB.
- Identify the device with a vision model through the Vercel AI Gateway. The result fills in type, brand, model, estimated year, condition, and confidence so a person can correct it.
- If `AI_GATEWAY_API_KEY` is missing locally, or the call fails, the app uses the file-name identifier and labels the result a demo estimate.
- See a demo dollar range, a typical weight kept out of the landfill, and the school's running pounds, CO2e, and value.
- Pick a sample buyer on the list or the map and request an offer. Status moves requested → offered → accepted → picked up → paid. Buyer replies are simulated.
- Read the impact dashboard: pounds diverted, CO2e avoided, devices counted for reuse versus recycling, revenue from accepted and paid offers, and a simple chart over time.

Weights, CO2e, and prices are estimates. The [about page](src/app/about/page.tsx) cites the method.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) with React and TypeScript
- [Tailwind CSS](https://tailwindcss.com)
- [Vercel AI SDK](https://ai-sdk.dev) (`ai`) and [Zod](https://zod.dev). Structured photo output uses `generateText` with `Output.object()`, which is the current structured-output API. The gateway model string defaults to `google/gemini-2.5-flash`.
- [Supabase](https://supabase.com) for `devices` and `offers`, with a browser fallback
- [Leaflet](https://leafletjs.com/) and OpenStreetMap for the demo buyer map (no API key)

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

The demo policies let anyone with the anon key read and write these rows. Add school accounts and tighten the policies before storing real inventory. Offers need the `update` policy so status can advance.

### Photo identification

```bash
# optional, local only
AI_GATEWAY_API_KEY=your-gateway-key
# optional override
AI_GATEWAY_MODEL=google/gemini-2.5-flash
```

On Vercel, the AI Gateway authenticates with OIDC and `AI_GATEWAY_API_KEY` is not required. Do not commit either secret.

## Tests

```bash
npm test
```

Vitest covers the demo estimate rules: resale price ranges and sample buyer payouts, device weight, CO2e and impact totals (including an empty log), offer status transitions from requested through paid, and the file-name fallback identifier. Photo compression stays out of this suite because it needs the browser canvas.

## Deploy to Vercel

Import this repository. The framework preset is Next.js. Add the `NEXT_PUBLIC_` Supabase variables if the deployed app should share a database. Without them, each visitor gets the browser fallback. OIDC covers the gateway in production.

## AI use

The product calls a vision model, through the Vercel AI Gateway, to guess what is in a device photo. That guess is shown for correction and labeled a demo estimate when the model is not used. Prices, buyer responses, weights, and CO2e are rules and published averages, not model output.

AI coding tools were used to help build this app.
