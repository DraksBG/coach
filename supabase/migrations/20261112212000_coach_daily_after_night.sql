select cron.schedule('coach-daily', '10,40 3-11 * * *', $$
  select net.http_post(
    url := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/coach',
    body := '{"daily": true}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-sync-secret', (select value from private.sync_secret)),
    timeout_milliseconds := 150000)
  where not exists (
      select 1 from public.coach_messages
      where hidden and (created_at at time zone 'Europe/Sofia')::date = (now() at time zone 'Europe/Sofia')::date)
    and (
      exists (
        select 1 from public.daily_health
        where date = (now() at time zone 'Europe/Sofia')::date and (sleep_s is not null or hrv_ms is not null))
      or extract(hour from now()) >= 11)
$$);
