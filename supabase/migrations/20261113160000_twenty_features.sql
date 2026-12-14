alter table public.daily_health
  add column stress_avg smallint,
  add column battery_high smallint,
  add column battery_low smallint,
  add column battery_charged smallint,
  add column battery_drained smallint,
  add column respiration numeric,
  add column spo2 numeric,
  add column steps integer,
  add column deep_s integer,
  add column light_s integer,
  add column rem_s integer,
  add column awake_s integer,
  add column need_min smallint,
  add column next_need_min smallint,
  add column bed_min smallint,
  add column wake_min smallint,
  add column sleep_respiration numeric,
  add column sleep_stress numeric;

update public.daily_health set
  stress_avg = (raw #>> '{daily,stress,avgLevel}')::numeric,
  battery_high = (raw #>> '{daily,bodyBattery,maxValue}')::numeric,
  battery_low = (raw #>> '{daily,bodyBattery,minValue}')::numeric,
  battery_charged = (raw #>> '{daily,bodyBattery,chargedValue}')::numeric,
  battery_drained = (raw #>> '{daily,bodyBattery,drainedValue}')::numeric,
  respiration = (raw #>> '{daily,respiration,avgValue}')::numeric,
  spo2 = (raw #>> '{daily,pulseOx,avgValue}')::numeric,
  steps = (raw #>> '{daily,movement,steps,value}')::numeric
where raw ? 'daily';

create or replace view public.activity_details with (security_invoker = true) as
select
  id, sport, name, started_at, local_date, duration_s, distance_m, avg_hr, max_hr, load,
  (raw->>'elevationGain')::numeric as elevation_m,
  (raw->>'calories')::numeric as calories,
  (raw->>'averageRunningCadenceInStepsPerMinute')::numeric as cadence,
  (raw->>'avgPower')::numeric as avg_power,
  (raw->>'aerobicTrainingEffect')::numeric as aerobic_effect,
  (raw->>'anaerobicTrainingEffect')::numeric as anaerobic_effect,
  raw->>'trainingEffectLabel' as effect_label,
  (raw->>'hrTimeInZone_1')::numeric as zone1_s,
  (raw->>'hrTimeInZone_2')::numeric as zone2_s,
  (raw->>'hrTimeInZone_3')::numeric as zone3_s,
  (raw->>'hrTimeInZone_4')::numeric as zone4_s,
  (raw->>'hrTimeInZone_5')::numeric as zone5_s,
  (raw->>'fastestSplit_1000')::numeric as best_1k_s,
  (raw->>'fastestSplit_5000')::numeric as best_5k_s,
  (raw->>'fastestSplit_10000')::numeric as best_10k_s,
  (raw->>'fastestSplit_21098')::numeric as best_half_s,
  (raw->>'fastestSplit_42195')::numeric as best_marathon_s,
  coalesce(raw->'splitSummaries', '[]'::jsonb) as parts,
  (raw->>'startLatitude')::numeric as start_lat,
  (raw->>'startLongitude')::numeric as start_lon,
  (raw->>'avgStrideLength')::numeric as stride_cm,
  (raw->>'avgGroundContactTime')::numeric as ground_contact_ms,
  (raw->>'avgVerticalRatio')::numeric as vertical_ratio,
  (raw->>'avgGroundContactBalance')::numeric as balance_left,
  (raw->>'normPower')::numeric as norm_power,
  (raw->>'avgGradeAdjustedSpeed')::numeric as gap_speed,
  (raw->>'differenceBodyBattery')::numeric as battery_change,
  (raw->>'powerTimeInZone_1')::numeric as power1_s,
  (raw->>'powerTimeInZone_2')::numeric as power2_s,
  (raw->>'powerTimeInZone_3')::numeric as power3_s,
  (raw->>'powerTimeInZone_4')::numeric as power4_s,
  (raw->>'powerTimeInZone_5')::numeric as power5_s
from public.activities;

create table public.habit_log (
  date date not null,
  habit text not null check (char_length(habit) between 1 and 30),
  primary key (date, habit)
);

create table public.availability (
  date date primary key,
  minutes smallint not null check (minutes between 0 and 600)
);

create table public.trips (
  id bigint generated always as identity primary key,
  from_date date not null,
  to_date date not null check (to_date >= from_date),
  shift_h smallint not null check (shift_h between -12 and 14),
  place text not null default '' check (char_length(place) <= 60)
);

create table public.gear (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 60),
  sport text not null check (sport in ('running', 'cycling', 'swimming', 'strength', 'other')),
  started_on date not null,
  start_km numeric not null default 0 check (start_km >= 0),
  limit_km numeric check (limit_km > 0),
  retired_on date
);

create table public.session_debriefs (
  activity_id bigint primary key references public.activities (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table public.goals add column priority text not null default 'A' check (priority in ('A', 'B', 'C'));

alter table public.habit_log enable row level security;
alter table public.availability enable row level security;
alter table public.trips enable row level security;
alter table public.gear enable row level security;
alter table public.session_debriefs enable row level security;

create policy "owner manages habits" on public.habit_log for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner manages availability" on public.availability for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner manages trips" on public.trips for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner manages gear" on public.gear for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner reads debriefs" on public.session_debriefs for select to authenticated
  using ((select public.is_owner()));

select cron.schedule('coach-debrief', '7,37 * * * *', $$
  select net.http_post(
    url := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/coach',
    body := '{"debrief": true}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-sync-secret', (select value from private.sync_secret)),
    timeout_milliseconds := 150000)
  where exists (
    select 1 from public.activities a
    where a.started_at > now() - interval '36 hours' and a.duration_s >= 600
      and not exists (select 1 from public.session_debriefs d where d.activity_id = a.id))
$$);

select cron.schedule('coach-evening', '30 17 * * *', $$
  select net.http_post(
    url := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/coach',
    body := '{"evening": true}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-sync-secret', (select value from private.sync_secret)),
    timeout_milliseconds := 150000)
$$);
