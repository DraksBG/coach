create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.sync_secret (
  id int primary key default 1 check (id = 1),
  value text not null default encode(extensions.gen_random_bytes(32), 'hex')
);
insert into private.sync_secret default values;

create table public.owner (
  id int primary key default 1 check (id = 1),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function private.claim_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.owner) then
    raise exception 'This app has an owner already';
  end if;
  insert into public.owner (user_id) values (new.id);
  return new;
end;
$$;

create trigger claim_owner after insert on auth.users
  for each row execute function private.claim_owner();

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.owner where user_id = (select auth.uid()));
$$;

create or replace function public.sync_secret_ok(secret text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from private.sync_secret where value = secret);
$$;
revoke execute on function public.sync_secret_ok(text) from public, anon, authenticated;

create table public.activities (
  id bigint primary key,
  sport text not null,
  name text not null default '',
  started_at timestamptz not null,
  local_date date not null,
  duration_s numeric not null default 0,
  distance_m numeric,
  avg_hr numeric,
  max_hr numeric,
  raw jsonb not null,
  synced_at timestamptz not null default now()
);
create index activities_local_date on public.activities (local_date desc);

create table public.daily_health (
  date date primary key,
  resting_hr numeric,
  hrv_ms numeric,
  sleep_s numeric,
  sleep_score numeric,
  raw jsonb not null default '{}'::jsonb,
  synced_at timestamptz not null default now()
);

create table public.athlete (
  id int primary key default 1 check (id = 1),
  hr_rest numeric,
  hr_max numeric,
  raw jsonb not null default '{}'::jsonb,
  synced_at timestamptz not null default now()
);

create table public.sync_runs (
  id bigint generated always as identity primary key,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  ok boolean,
  message text,
  counts jsonb not null default '{}'::jsonb
);

alter table public.owner enable row level security;
alter table public.activities enable row level security;
alter table public.daily_health enable row level security;
alter table public.athlete enable row level security;
alter table public.sync_runs enable row level security;

create policy "owner reads own row" on public.owner for select to authenticated using (user_id = (select auth.uid()));
create policy "owner reads activities" on public.activities for select to authenticated using ((select public.is_owner()));
create policy "owner reads daily health" on public.daily_health for select to authenticated using ((select public.is_owner()));
create policy "owner reads athlete" on public.athlete for select to authenticated using ((select public.is_owner()));
create policy "owner reads sync runs" on public.sync_runs for select to authenticated using ((select public.is_owner()));
