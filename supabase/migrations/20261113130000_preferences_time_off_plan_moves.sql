create table public.athlete_settings (
  id boolean primary key default true check (id),
  days_per_week smallint not null default 5 check (days_per_week between 1 and 7),
  long_day smallint not null default 7 check (long_day between 1 and 7),
  strength_per_week smallint not null default 1 check (strength_per_week between 0 and 4),
  race_5k_s numeric check (race_5k_s between 600 and 3600),
  updated_at timestamptz not null default now()
);

create table public.time_off (
  id bigint generated always as identity primary key,
  from_date date not null,
  to_date date not null check (to_date >= from_date),
  kind text not null check (kind in ('holiday', 'unwell', 'injury')),
  note text not null default '' check (char_length(note) <= 200)
);

alter table public.athlete_settings enable row level security;
alter table public.time_off enable row level security;

create policy "owner manages settings" on public.athlete_settings for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner manages time off" on public.time_off for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner moves planned sessions" on public.planned_sessions for update to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner skips planned sessions" on public.planned_sessions for delete to authenticated
  using ((select public.is_owner()));
