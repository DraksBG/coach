create table public.garmin_raw (
  kind text not null,
  key text not null,
  body jsonb not null,
  fetched_at timestamptz not null default now(),
  primary key (kind, key)
);
alter table public.garmin_raw enable row level security;
