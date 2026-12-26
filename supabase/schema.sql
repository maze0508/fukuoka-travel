-- Run this in Supabase SQL Editor. Membership-based RLS for two private travel groups.
create extension if not exists pgcrypto;
create table if not exists public.trip_members (
  user_id uuid not null references auth.users(id) on delete cascade,
  group_id text not null check (group_id in ('group-one','group-two')),
  role text not null default 'editor' check (role in ('owner','editor')),
  created_at timestamptz not null default now(),
  primary key (user_id, group_id)
);
create table if not exists public.travel_items (
  id uuid primary key default gen_random_uuid(),
  group_id text not null check (group_id in ('group-one','group-two')),
  type text not null check (type in ('expense','packing','checkin','note')),
  data jsonb not null default '{}'::jsonb,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists travel_items_type_idx on public.travel_items(type);
create index if not exists travel_items_group_idx on public.travel_items(group_id);
alter table public.trip_members enable row level security;
alter table public.travel_items enable row level security;
-- Users can see only their own membership records.
drop policy if exists "members can view own memberships" on public.trip_members;
create policy "members can view own memberships" on public.trip_members for select to authenticated using (user_id = auth.uid());
-- Group data is available only to users who are members of that group.
drop policy if exists "group members can read items" on public.travel_items;
create policy "group members can read items" on public.travel_items for select to authenticated using (exists (select 1 from public.trip_members m where m.user_id = auth.uid() and m.group_id = travel_items.group_id));
drop policy if exists "group members can insert items" on public.travel_items;
create policy "group members can insert items" on public.travel_items for insert to authenticated with check (auth.uid() = user_id and exists (select 1 from public.trip_members m where m.user_id = auth.uid() and m.group_id = travel_items.group_id));
drop policy if exists "group members can update items" on public.travel_items;
create policy "group members can update items" on public.travel_items for update to authenticated using (exists (select 1 from public.trip_members m where m.user_id = auth.uid() and m.group_id = travel_items.group_id)) with check (exists (select 1 from public.trip_members m where m.user_id = auth.uid() and m.group_id = travel_items.group_id));
drop policy if exists "group members can delete items" on public.travel_items;
create policy "group members can delete items" on public.travel_items for delete to authenticated using (exists (select 1 from public.trip_members m where m.user_id = auth.uid() and m.group_id = travel_items.group_id));
-- Realtime
alter publication supabase_realtime add table public.travel_items;
-- This travel journal intentionally has no photo-upload feature or Supabase Storage bucket.
-- Check-ins store only text labels and completion state in travel_items.

-- AFTER each companion signs in once, add their auth.users UUID to the relevant group(s).
-- Find UUIDs in Supabase Dashboard > Authentication > Users, then run examples:
-- insert into public.trip_members(user_id, group_id, role) values ('USER_UUID_HERE','group-one','owner');
-- insert into public.trip_members(user_id, group_id, role) values ('USER_UUID_HERE','group-two','editor');
-- A person who belongs to both groups needs two membership rows.
