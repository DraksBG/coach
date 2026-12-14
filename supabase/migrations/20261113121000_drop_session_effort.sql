alter table public.session_feedback
  drop column effort,
  alter column feel set not null;
