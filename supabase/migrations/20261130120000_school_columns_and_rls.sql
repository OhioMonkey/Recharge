-- School columns and row-level security.
-- Run this yourself in the Supabase SQL editor after the devices and offers
-- migrations. Do not apply it from the app, and do not run it against a
-- project that still needs the open demo policies.
--
-- Anonymous clients lose read and write access. Authenticated staff can
-- read and write only the rows for a school they belong to.

create table if not exists public.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now(),
  constraint schools_name_not_blank check (char_length(btrim(name)) > 0)
);

create table if not exists public.school_members (
  school_id uuid not null references public.schools (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'staff',
  created_at timestamptz not null default now(),
  primary key (school_id, user_id),
  constraint school_members_role_allowed check (role in ('staff', 'admin'))
);

create index if not exists school_members_user_id_idx
  on public.school_members (user_id);

alter table public.schools enable row level security;
alter table public.school_members enable row level security;

create schema if not exists private;

create or replace function private.is_school_member(target uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.school_members
    where school_id = target
      and user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_school_member(uuid) from public;
grant execute on function private.is_school_member(uuid) to authenticated;

alter table public.devices
  add column if not exists school_id uuid references public.schools (id),
  add column if not exists brand text,
  add column if not exists model text,
  add column if not exists serial_number text,
  add column if not exists asset_tag text,
  add column if not exists estimated_year integer,
  add column if not exists value_low numeric(12, 2),
  add column if not exists value_high numeric(12, 2),
  add column if not exists wiped_attested boolean not null default false,
  add column if not exists wiped_attested_at timestamptz,
  add column if not exists wipe_attested_by text,
  add column if not exists disposition_approved_by text,
  add column if not exists disposition_reference text,
  add column if not exists pickup_fee numeric(12, 2),
  add column if not exists other_fee numeric(12, 2),
  add column if not exists uniform_lot boolean;

alter table public.devices
  drop constraint if exists devices_year_range;

alter table public.devices
  add constraint devices_year_range
  check (estimated_year is null or estimated_year between 1990 and 2035);

create index if not exists devices_school_id_idx on public.devices (school_id);

alter table public.offers
  add column if not exists school_id uuid references public.schools (id),
  add column if not exists wiped_attested boolean not null default false,
  add column if not exists wiped_attested_at timestamptz,
  add column if not exists simulated boolean not null default true,
  add column if not exists uniform_lot boolean;

create index if not exists offers_school_id_idx on public.offers (school_id);

-- Rows logged before schools existed have a null school_id. The membership
-- policies below hide those rows. Assign them to one school first, and add
-- anyone who already has an auth user as a member so the log stays visible.
do $$
declare
  legacy_school uuid;
begin
  if exists (select 1 from public.devices where school_id is null)
     or exists (select 1 from public.offers where school_id is null) then
    insert into public.schools (name)
    values ('Existing school inventory')
    returning id into legacy_school;

    update public.devices
    set school_id = legacy_school
    where school_id is null;

    update public.offers
    set school_id = legacy_school
    where school_id is null;

    insert into public.school_members (school_id, user_id, role)
    select legacy_school, users.id, 'admin'
    from auth.users as users
    on conflict (school_id, user_id) do nothing;
  end if;
end $$;

drop policy if exists devices_public_select on public.devices;
drop policy if exists devices_public_insert on public.devices;
drop policy if exists offers_public_select on public.offers;
drop policy if exists offers_public_insert on public.offers;
drop policy if exists offers_public_update on public.offers;

revoke all on table public.devices from anon;
revoke all on table public.offers from anon;
revoke all on table public.schools from anon;
revoke all on table public.school_members from anon;

grant select, insert, update, delete on table public.devices to authenticated;
grant select, insert, update, delete on table public.offers to authenticated;
grant select on table public.schools to authenticated;
grant select on table public.school_members to authenticated;

drop policy if exists devices_school_select on public.devices;
drop policy if exists devices_school_insert on public.devices;
drop policy if exists devices_school_update on public.devices;
drop policy if exists devices_school_delete on public.devices;
drop policy if exists offers_school_select on public.offers;
drop policy if exists offers_school_insert on public.offers;
drop policy if exists offers_school_update on public.offers;
drop policy if exists offers_school_delete on public.offers;
drop policy if exists schools_member_select on public.schools;
drop policy if exists school_members_self_select on public.school_members;

create policy devices_school_select
  on public.devices
  for select
  to authenticated
  using ((select private.is_school_member(school_id)));

create policy devices_school_insert
  on public.devices
  for insert
  to authenticated
  with check ((select private.is_school_member(school_id)));

create policy devices_school_update
  on public.devices
  for update
  to authenticated
  using ((select private.is_school_member(school_id)))
  with check ((select private.is_school_member(school_id)));

create policy devices_school_delete
  on public.devices
  for delete
  to authenticated
  using ((select private.is_school_member(school_id)));

create policy offers_school_select
  on public.offers
  for select
  to authenticated
  using ((select private.is_school_member(school_id)));

create policy offers_school_insert
  on public.offers
  for insert
  to authenticated
  with check ((select private.is_school_member(school_id)));

create policy offers_school_update
  on public.offers
  for update
  to authenticated
  using ((select private.is_school_member(school_id)))
  with check ((select private.is_school_member(school_id)));

create policy offers_school_delete
  on public.offers
  for delete
  to authenticated
  using ((select private.is_school_member(school_id)));

create policy schools_member_select
  on public.schools
  for select
  to authenticated
  using ((select private.is_school_member(id)));

create policy school_members_self_select
  on public.school_members
  for select
  to authenticated
  using (user_id = (select auth.uid()));

alter table public.devices force row level security;
alter table public.schools force row level security;
alter table public.school_members force row level security;
alter table public.offers force row level security;
