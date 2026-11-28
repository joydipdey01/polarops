-- ============================================================================
-- PolarOps — complete Supabase schema
-- Run this whole file once in: Supabase Dashboard → SQL Editor → New query → Run
-- Safe to re-run (uses IF NOT EXISTS / CREATE OR REPLACE where possible).
-- ============================================================================

create extension if not exists pgcrypto;

-- ───────────── Organisations & profiles ─────────────
create table if not exists public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  join_code text not null unique default upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8)),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete cascade,
  email text,
  full_name text not null default '',
  role text not null default 'member' check (role in ('admin', 'member')),
  locale text not null default 'en' check (locale in ('en', 'hi', 'bn')),
  created_at timestamptz not null default now()
);
create index if not exists profiles_org_idx on public.profiles(org_id);

-- helper: org of the calling user (SECURITY DEFINER avoids RLS recursion)
create or replace function public.current_org_id()
returns uuid language sql stable security definer set search_path = public as $$
  select org_id from public.profiles where id = auth.uid()
$$;

create or replace function public.is_org_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

-- ───────────── New-user trigger ─────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_org uuid;
  v_role text := 'member';
  v_code text := upper(trim(coalesce(new.raw_user_meta_data->>'join_code', '')));
  v_name text := left(trim(coalesce(new.raw_user_meta_data->>'organisation', '')), 120);
  v_locale text := coalesce(new.raw_user_meta_data->>'locale', 'en');
begin
  if v_locale not in ('en', 'hi', 'bn') then v_locale := 'en'; end if;

  if v_code <> '' then
    select id into v_org from public.organizations where join_code = v_code;
    if v_org is null then
      raise exception 'invalid_join_code';
    end if;
  else
    insert into public.organizations(name)
    values (case when char_length(v_name) >= 2 then v_name else 'My organisation' end)
    returning id into v_org;
    v_role := 'admin';
  end if;

  insert into public.profiles(id, org_id, email, full_name, role, locale)
  values (new.id, v_org, new.email, left(trim(coalesce(new.raw_user_meta_data->>'full_name', '')), 120), v_role, v_locale);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────── Operational tables ─────────────
create table if not exists public.expeditions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.current_org_id() references public.organizations(id) on delete cascade,
  name text not null check (char_length(name) between 2 and 160),
  code text,
  season text,
  location text,
  status text not null default 'planning' check (status in ('planning','mobilising','active','completed','cancelled')),
  start_date date,
  end_date date,
  leader text,
  notes text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.personnel (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.current_org_id() references public.organizations(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 160),
  role text,
  expedition_id uuid references public.expeditions(id) on delete set null,
  status text not null default 'available' check (status in ('available','deployed','on_leave','medical_hold','returned')),
  medical_clearance date,
  phone text,
  emergency_contact text,
  notes text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.movements (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.current_org_id() references public.organizations(id) on delete cascade,
  personnel_id uuid references public.personnel(id) on delete set null,
  expedition_id uuid references public.expeditions(id) on delete set null,
  mode text not null default 'ship' check (mode in ('ship','aircraft','helicopter','vehicle','on_foot')),
  from_location text,
  to_location text,
  depart_at timestamptz,
  arrive_at timestamptz,
  status text not null default 'scheduled' check (status in ('scheduled','in_transit','arrived','delayed','cancelled')),
  notes text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.cargo_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.current_org_id() references public.organizations(id) on delete cascade,
  tracking_no text,
  description text not null check (char_length(description) between 2 and 300),
  expedition_id uuid references public.expeditions(id) on delete set null,
  category text not null default 'other' check (category in ('food','fuel','scientific','medical','equipment','shelter','clothing','communications','other')),
  weight_kg numeric(12,2) check (weight_kg is null or weight_kg >= 0),
  quantity numeric(12,2) check (quantity is null or quantity >= 0),
  origin text,
  destination text,
  current_location text,
  priority text not null default 'medium' check (priority in ('low','medium','high','critical')),
  status text not null default 'booked' check (status in ('booked','packed','in_transit','customs','delivered','delayed','lost')),
  eta date,
  notes text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory_items (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.current_org_id() references public.organizations(id) on delete cascade,
  sku text,
  name text not null check (char_length(name) between 2 and 160),
  category text not null default 'other' check (category in ('food','fuel','scientific','medical','equipment','shelter','clothing','communications','other')),
  expedition_id uuid references public.expeditions(id) on delete set null,
  store text,
  quantity numeric(12,2) not null default 0 check (quantity >= 0),
  unit text,
  reorder_level numeric(12,2) check (reorder_level is null or reorder_level >= 0),
  expiry_date date,
  notes text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.incidents (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.current_org_id() references public.organizations(id) on delete cascade,
  title text not null check (char_length(title) between 2 and 200),
  severity text not null default 'medium' check (severity in ('low','medium','high','critical')),
  status text not null default 'open' check (status in ('open','responding','resolved','closed')),
  expedition_id uuid references public.expeditions(id) on delete set null,
  location text,
  description text,
  reported_by text,
  response_actions text,
  occurred_at timestamptz default now(),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null default public.current_org_id() references public.organizations(id) on delete cascade,
  type text not null check (type in ('expedition','cargo','inventory','personnel','incident')),
  title text not null,
  expedition_id uuid references public.expeditions(id) on delete set null,
  body jsonb not null default '{}'::jsonb,
  ai_feedback text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);

-- indexes
create index if not exists expeditions_org_idx on public.expeditions(org_id, created_at desc);
create index if not exists personnel_org_idx on public.personnel(org_id, created_at desc);
create index if not exists movements_org_idx on public.movements(org_id, depart_at desc);
create index if not exists cargo_org_idx on public.cargo_items(org_id, created_at desc);
create index if not exists inventory_org_idx on public.inventory_items(org_id, created_at desc);
create index if not exists incidents_org_idx on public.incidents(org_id, created_at desc);
create index if not exists reports_org_idx on public.reports(org_id, created_at desc);

-- updated_at trigger
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array['expeditions','personnel','movements','cargo_items','inventory_items','incidents'] loop
    execute format('drop trigger if exists touch_%1$s on public.%1$s', t);
    execute format('create trigger touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ───────────── Row Level Security ─────────────
alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.expeditions enable row level security;
alter table public.personnel enable row level security;
alter table public.movements enable row level security;
alter table public.cargo_items enable row level security;
alter table public.inventory_items enable row level security;
alter table public.incidents enable row level security;
alter table public.reports enable row level security;

-- organisations: members can read their own; admins can rename
drop policy if exists org_select on public.organizations;
create policy org_select on public.organizations for select to authenticated using (id = public.current_org_id());
drop policy if exists org_update on public.organizations;
create policy org_update on public.organizations for update to authenticated
  using (id = public.current_org_id() and public.is_org_admin())
  with check (id = public.current_org_id());
revoke update on public.organizations from authenticated;
grant update (name) on public.organizations to authenticated;

-- profiles: read colleagues, edit only own name/locale
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or org_id = public.current_org_id());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
revoke update on public.profiles from authenticated;
grant update (full_name, locale) on public.profiles to authenticated;

-- operational tables: full access within own organisation only
do $$
declare t text;
begin
  foreach t in array array['expeditions','personnel','movements','cargo_items','inventory_items','incidents','reports'] loop
    execute format('drop policy if exists %1$s_all on public.%1$s', t);
    execute format(
      'create policy %1$s_all on public.%1$s for all to authenticated using (org_id = public.current_org_id()) with check (org_id = public.current_org_id())',
      t);
  end loop;
end $$;

-- ───────────── Rate limiting (guest chat cap, auth throttling, AI usage) ─────────────
create table if not exists public.rate_limits (
  key text primary key,
  window_start timestamptz not null default now(),
  count int not null default 0
);
alter table public.rate_limits enable row level security;   -- no policies: not readable by clients
revoke all on public.rate_limits from anon, authenticated;

-- Returns remaining allowance (>= 0) or -1 when the limit is exceeded.
create or replace function public.rate_limit_hit(p_key text, p_max int, p_window_seconds int)
returns int language plpgsql security definer set search_path = public as $$
declare v_count int;
begin
  if p_key is null or char_length(p_key) > 120 or p_max < 1 or p_window_seconds < 1 then
    return -1;
  end if;
  insert into public.rate_limits as r(key, window_start, count) values (p_key, now(), 1)
  on conflict (key) do update set
    window_start = case when r.window_start < now() - make_interval(secs => p_window_seconds) then now() else r.window_start end,
    count = case when r.window_start < now() - make_interval(secs => p_window_seconds) then 1 else r.count + 1 end
  returning r.count into v_count;
  return case when v_count <= p_max then p_max - v_count else -1 end;
end $$;
revoke all on function public.rate_limit_hit(text, int, int) from public;
grant execute on function public.rate_limit_hit(text, int, int) to anon, authenticated;

-- optional housekeeping: delete stale counters (schedule with pg_cron if you like)
create or replace function public.purge_rate_limits() returns void language sql security definer set search_path = public as $$
  delete from public.rate_limits where window_start < now() - interval '2 days'
$$;
revoke all on function public.purge_rate_limits() from public, anon, authenticated;

-- ───────────── Self-healing: make sure every signed-in user has a profile + organisation ─────────────
-- (covers accounts created before this schema was installed, or if a trigger ever failed)
create or replace function public.ensure_profile()
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_org uuid;
  v_user auth.users%rowtype;
begin
  if v_uid is null then return null; end if;
  select org_id into v_org from public.profiles where id = v_uid;
  if v_org is not null then return v_org; end if;

  select * into v_user from auth.users where id = v_uid;
  insert into public.organizations(name)
  values (coalesce(nullif(left(trim(v_user.raw_user_meta_data->>'organisation'), 120), ''), 'My organisation'))
  returning id into v_org;
  insert into public.profiles(id, org_id, email, full_name, role)
  values (v_uid, v_org, v_user.email, left(trim(coalesce(v_user.raw_user_meta_data->>'full_name', '')), 120), 'admin')
  on conflict (id) do nothing;
  return v_org;
end $$;
revoke all on function public.ensure_profile() from public, anon;
grant execute on function public.ensure_profile() to authenticated;

-- one-time backfill for users that already exist without a profile
do $$
declare u record; v_org uuid;
begin
  for u in select * from auth.users where id not in (select id from public.profiles) loop
    insert into public.organizations(name)
    values (coalesce(nullif(left(trim(u.raw_user_meta_data->>'organisation'), 120), ''), 'My organisation'))
    returning id into v_org;
    insert into public.profiles(id, org_id, email, full_name, role)
    values (u.id, v_org, u.email, left(trim(coalesce(u.raw_user_meta_data->>'full_name', '')), 120), 'admin');
  end loop;
end $$;

-- ───────────── Table permissions (newer Supabase projects do not auto-grant these) ─────────────
-- PolarOps: table permissions for signed-in users (Row Level Security still restricts rows to each organisation)
grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on
  public.expeditions, public.personnel, public.movements, public.cargo_items,
  public.inventory_items, public.incidents, public.reports
to authenticated;

grant select on public.organizations, public.profiles to authenticated;
grant update (name) on public.organizations to authenticated;
grant update (full_name, locale) on public.profiles to authenticated;

grant execute on function public.current_org_id() to authenticated;
grant execute on function public.is_org_admin() to authenticated;
grant execute on function public.ensure_profile() to authenticated;
grant execute on function public.rate_limit_hit(text, int, int) to anon, authenticated;

-- ───────────── Team join code: stronger default + admin can regenerate ─────────────
alter table public.organizations
  alter column join_code set default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));

create or replace function public.regenerate_join_code()
returns text language plpgsql security definer set search_path = public as $$
declare v_code text;
begin
  if not public.is_org_admin() then raise exception 'forbidden'; end if;
  update public.organizations
     set join_code = upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
   where id = public.current_org_id()
   returning join_code into v_code;
  return v_code;
end $$;
revoke all on function public.regenerate_join_code() from public, anon;
grant execute on function public.regenerate_join_code() to authenticated;
