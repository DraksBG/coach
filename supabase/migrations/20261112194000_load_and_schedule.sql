alter table public.activities add column load numeric;

drop table public.athlete;

select cron.schedule('garmin-sync', '*/30 * * * *', $$
  select net.http_post(
    url := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/garmin-sync',
    body := '{"days": 3}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-sync-secret', (select value from private.sync_secret)),
    timeout_milliseconds := 150000)
$$);
