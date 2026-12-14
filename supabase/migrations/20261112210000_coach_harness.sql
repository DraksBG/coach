alter table public.coach_messages add column hidden boolean not null default false;

create table public.coach_runs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  model text not null,
  ok boolean not null,
  error text,
  turns int,
  stop_reason text,
  steps jsonb not null default '[]'::jsonb,
  input_tokens int,
  output_tokens int,
  cache_read_tokens int,
  cache_write_tokens int,
  latency_ms int not null
);

create table public.coach_notes (
  id bigint generated always as identity primary key,
  created_on date not null default current_date,
  note text not null check (char_length(note) between 1 and 300)
);

create table public.planned_sessions (
  id bigint generated always as identity primary key,
  date date not null,
  sport text not null check (sport in ('running', 'cycling', 'swimming', 'strength', 'other')),
  title text not null check (char_length(title) between 1 and 80),
  details text not null default '',
  duration_min int not null check (duration_min between 5 and 600),
  intensity text not null check (intensity in ('easy', 'moderate', 'hard')),
  source text not null default 'coach' check (source in ('coach', 'runna')),
  change_note text not null default '',
  updated_at timestamptz not null default now()
);
create index planned_sessions_date on public.planned_sessions (date);

create table public.plan_proposals (
  id bigint generated always as identity primary key,
  created_on date not null default current_date,
  action text not null check (action in ('add', 'update', 'remove')),
  plan_id bigint,
  change jsonb not null default '{}'::jsonb,
  summary text not null,
  reason text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  decided_at timestamptz
);

alter table public.coach_runs enable row level security;
alter table public.coach_notes enable row level security;
alter table public.planned_sessions enable row level security;
alter table public.plan_proposals enable row level security;

create policy "owner reads coach runs" on public.coach_runs for select to authenticated using ((select public.is_owner()));
create policy "owner reads coach notes" on public.coach_notes for select to authenticated using ((select public.is_owner()));
create policy "owner reads planned sessions" on public.planned_sessions for select to authenticated using ((select public.is_owner()));
create policy "owner reads plan proposals" on public.plan_proposals for select to authenticated using ((select public.is_owner()));
