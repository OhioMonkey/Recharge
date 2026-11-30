-- Buyer offers for logged devices.
-- Run this after the devices migration. Same demo posture: anon can read,
-- insert, and update every row. Tighten to a school owner before real payouts.
--
-- Status moves in one direction:
-- requested -> offered -> accepted -> picked_up -> paid

create table public.offers (
  id bigint generated always as identity primary key,
  device_id text,
  device_type text not null,
  brand text,
  model text,
  condition text not null,
  quantity integer not null,
  buyer_id text not null,
  buyer_name text not null,
  payout numeric(12, 2) not null,
  estimated_value numeric(12, 2) not null,
  status text not null default 'requested',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint offers_device_type_not_blank check (char_length(btrim(device_type)) > 0),
  constraint offers_condition_allowed check (
    condition in ('working', 'damaged', 'parts_only', 'unknown')
  ),
  constraint offers_quantity_positive check (quantity > 0),
  constraint offers_payout_nonnegative check (payout >= 0),
  constraint offers_estimated_value_nonnegative check (estimated_value >= 0),
  constraint offers_buyer_not_blank check (char_length(btrim(buyer_id)) > 0),
  constraint offers_status_allowed check (
    status in ('requested', 'offered', 'accepted', 'picked_up', 'paid')
  )
);

create index offers_created_at_idx on public.offers (created_at desc);
create index offers_status_idx on public.offers (status);

alter table public.offers enable row level security;

grant select, insert, update on table public.offers to anon, authenticated;
grant select, insert, update, delete on table public.offers to service_role;
grant usage, select on sequence public.offers_id_seq to anon, authenticated, service_role;

create policy offers_public_select
  on public.offers
  for select
  to anon, authenticated
  using (true);

create policy offers_public_insert
  on public.offers
  for insert
  to anon, authenticated
  with check (true);

create policy offers_public_update
  on public.offers
  for update
  to anon, authenticated
  using (true)
  with check (true);
