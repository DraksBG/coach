alter table public.plan_proposals add column batch text not null default '';

alter table public.plan_proposals drop constraint plan_proposals_status_check;

alter table public.plan_proposals
  add constraint plan_proposals_status_check check (status in ('pending', 'accepted', 'declined', 'replaced'));
