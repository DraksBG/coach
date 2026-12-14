alter table public.session_feedback
  alter column effort drop not null,
  add column feel smallint check (feel between 1 and 5);
