select cron.schedule('coach-weekly', '0 17 * * 0', $$
  select net.http_post(
    url := 'https://YOUR-PROJECT-REF.supabase.co/functions/v1/coach',
    body := '{"weekly": true}'::jsonb,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-sync-secret', (select value from private.sync_secret)),
    timeout_milliseconds := 150000)
$$);
