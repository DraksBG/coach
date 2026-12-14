create view public.activity_details with (security_invoker = true) as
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
  (raw->>'fastestSplit_42195')::numeric as best_marathon_s
from public.activities;

revoke all on public.activity_details from anon;

create table public.goals (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  sport text not null check (sport in ('running', 'cycling', 'swimming', 'strength', 'other')),
  event text not null check (char_length(event) between 1 and 40),
  title text not null check (char_length(title) between 1 and 80),
  date date not null,
  distance_m numeric check (distance_m > 0),
  target_s numeric check (target_s > 0),
  note text not null default '' check (char_length(note) <= 300),
  done boolean not null default false
);

create table public.session_feedback (
  activity_id bigint primary key references public.activities (id) on delete cascade,
  effort int not null check (effort between 1 and 10),
  note text not null default '' check (char_length(note) <= 300),
  updated_at timestamptz not null default now()
);

create table public.strength_sets (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  date date not null,
  exercise text not null check (char_length(exercise) between 1 and 60),
  reps int not null check (reps between 1 and 500),
  weight_kg numeric not null default 0 check (weight_kg between 0 and 1000)
);
create index strength_sets_date on public.strength_sets (date);

alter table public.goals enable row level security;
alter table public.session_feedback enable row level security;
alter table public.strength_sets enable row level security;

create policy "owner manages goals" on public.goals for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner manages session feedback" on public.session_feedback for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
create policy "owner manages strength sets" on public.strength_sets for all to authenticated
  using ((select public.is_owner())) with check ((select public.is_owner()));
