create table public.coach_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  input_tokens int,
  output_tokens int
);

alter table public.coach_messages enable row level security;

create policy "owner reads coach messages" on public.coach_messages for select to authenticated using ((select public.is_owner()));
