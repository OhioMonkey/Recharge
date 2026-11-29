# Recharge

Turn your school's dead tech into dollars, not landfill.

Recharge is a starter for Arbiter Hacks V1, on the Rethinking Waste track. Schools log retired or damaged devices — chargers, laptops, tablets, and the rest — so that pile can be matched with local refurbishers or parts buyers instead of disappearing into e-waste. The goal is revenue from disposal, plus a record of what was thrown out.

This repository is the first cut: a landing page, a device log, a dashboard with totals, and placeholder pages for refurbisher matching and revenue tracking.

## Tech stack

- [Next.js](https://nextjs.org) (App Router) with React and TypeScript
- [Tailwind CSS](https://tailwindcss.com) for styling
- [Supabase](https://supabase.com) (`@supabase/supabase-js`) for the `devices` table and optional email sign-in
- [Leaflet](https://leafletjs.com/) and OpenStreetMap for the demo buyer map (no API key)
- Ready to deploy on [Vercel](https://vercel.com) with `npm run build`

If `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are missing or still the placeholders in `.env.example`, the app still runs. Devices are stored in the browser (`localStorage`) so the demo works without a Supabase project. `/login` uses those same variables for email sign-in and explains that accounts are not connected when they are missing.

The log page can preview a device photo in the browser (it is never uploaded), suggest fields from the file name, and show a demo resale range plus sample buyers around Menlo Park. Pricing lives in `src/lib/valuation.ts` (`ValuationProvider`) and buyers in `src/lib/buyers.ts`, so a live API can replace the mocks later. Saving stores the midpoint of the range.

## Setup

Requirements: Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You can leave `.env.local` as placeholders and use the in-browser store.

To save devices in Supabase:

1. Create a project at [supabase.com](https://supabase.com).
2. In the SQL editor, run [`supabase/migrations/20261129230000_create_devices.sql`](supabase/migrations/20261129230000_create_devices.sql). That file creates `devices` (`id`, `device_type`, `condition`, `quantity`, `estimated_value`, `notes`, `created_at`), enables row level security, and grants read and insert to the anon key.
3. In Project Settings → API, copy the project URL and the anon (public) key into `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

4. Restart `npm run dev`.

The starter policies let anyone with the anon key read and insert rows. That is enough for a hackathon demo. Add school accounts and tighten the policies before storing real inventory.

## Deploy to Vercel

Import this repository in Vercel. The framework preset is Next.js, and `npm run build` needs no extra config. Add the same two `NEXT_PUBLIC_` variables in the project settings if you want the deployed app to use Supabase. Without them, each visitor gets the browser fallback.

## AI tools

AI coding tools were used to help build this starter.
