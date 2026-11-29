-- Recharge starter schema.
-- Run this in the Supabase SQL editor (or `supabase db push` once the CLI is linked).
--
-- This table is the inventory schools log: retired or damaged devices, how many,
-- and a rough dollar value. Auth and per-school ownership are not in this starter,
-- so anon and authenticated clients may read and insert every row. Tighten these
-- policies to a school owner before using real data.

create table public.devices (
  id bigint generated always as identity primary key,
  device_type text not null,
  condition text not null,
  quantity integer not null,
  estimated_value numeric(12, 2) not null,
  notes text,
  created_at timestamptz not null default now(),
  constraint devices_device_type_not_blank check (char_length(btrim(device_type)) > 0),
  constraint devices_condition_allowed check (
    condition in ('working', 'damaged', 'parts_only', 'unknown')
  ),
  constraint devices_quantity_positive check (quantity > 0),
  constraint devices_estimated_value_nonnegative check (estimated_value >= 0)
);

create index devices_created_at_idx on public.devices (created_at desc);

alter table public.devices enable row level security;

-- New projects do not expose tables to the Data API until these grants exist.
grant select, insert on table public.devices to anon, authenticated;
grant select, insert, update, delete on table public.devices to service_role;
grant usage, select on sequence public.devices_id_seq to anon, authenticated, service_role;

create policy devices_public_select
  on public.devices
  for select
  to anon, authenticated
  using (true);

create policy devices_public_insert
  on public.devices
  for insert
  to anon, authenticated
  with check (true);
