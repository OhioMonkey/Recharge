-- School accounts, private photos, staff invites, and real quote statuses.
-- Run this yourself after 20261130120000_school_columns_and_rls.sql.
-- Do not apply it from the app, and do not run it against a project that
-- still needs the open demo policies.

alter table public.devices
  add column if not exists photo_path text;

alter table public.offers
  add column if not exists contact_email text;

alter table public.offers drop constraint if exists offers_status_allowed;
alter table public.offers
  add constraint offers_status_allowed check (
    status in ('requested', 'offered', 'sent', 'quoted', 'accepted', 'picked_up', 'paid')
  );

create table if not exists public.school_invites (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.schools (id) on delete cascade,
  email text not null,
  role text not null default 'staff',
  token uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  constraint school_invites_role_allowed check (role in ('staff', 'admin')),
  constraint school_invites_email_not_blank check (char_length(btrim(email)) > 0)
);

create index if not exists school_invites_email_idx on public.school_invites (lower(email));

alter table public.school_invites enable row level security;
alter table public.school_invites force row level security;

grant select, insert on table public.school_invites to authenticated;

drop policy if exists school_invites_admin_select on public.school_invites;
drop policy if exists school_invites_admin_insert on public.school_invites;

create policy school_invites_admin_select
  on public.school_invites
  for select
  to authenticated
  using ((select private.is_school_member(school_id)));

create policy school_invites_admin_insert
  on public.school_invites
  for insert
  to authenticated
  with check (
    (select private.is_school_member(school_id))
    and exists (
      select 1
      from public.school_members
      where school_id = school_invites.school_id
        and user_id = (select auth.uid())
        and role = 'admin'
    )
  );

create or replace function public.create_school(school_name text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in first';
  end if;
  if char_length(btrim(school_name)) < 2 then
    raise exception 'Enter the school name';
  end if;
  insert into public.schools (name)
  values (btrim(school_name))
  returning id into new_id;
  insert into public.school_members (school_id, user_id, role)
  values (new_id, auth.uid(), 'admin');
  return new_id;
end;
$$;

create or replace function public.accept_school_invite(invite_token uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  invite public.school_invites%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Sign in first';
  end if;
  select * into invite
  from public.school_invites
  where token = invite_token
    and accepted_at is null;
  if invite.id is null then
    raise exception 'That invite is no longer open';
  end if;
  if lower(invite.email) <> lower(coalesce(auth.jwt() ->> 'email', '')) then
    raise exception 'Sign in with the invited email';
  end if;
  insert into public.school_members (school_id, user_id, role)
  values (invite.school_id, auth.uid(), invite.role)
  on conflict (school_id, user_id) do nothing;
  update public.school_invites
  set accepted_at = now()
  where id = invite.id;
  return invite.school_id;
end;
$$;

revoke all on function public.create_school(text) from public;
revoke all on function public.accept_school_invite(uuid) from public;
grant execute on function public.create_school(text) to authenticated;
grant execute on function public.accept_school_invite(uuid) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit)
values ('device-photos', 'device-photos', false, 5242880)
on conflict (id) do nothing;

drop policy if exists device_photos_member_read on storage.objects;
drop policy if exists device_photos_member_write on storage.objects;

create policy device_photos_member_read
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'device-photos'
    and (storage.foldername(name))[1] in (
      select school_members.school_id::text
      from public.school_members
      where school_members.user_id = (select auth.uid())
    )
  );

create policy device_photos_member_write
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'device-photos'
    and (storage.foldername(name))[1] in (
      select school_members.school_id::text
      from public.school_members
      where school_members.user_id = (select auth.uid())
    )
  );
