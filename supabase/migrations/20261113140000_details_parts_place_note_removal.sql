create or replace view public.activity_details with (security_invoker = true) as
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
  (raw->>'fastestSplit_42195')::numeric as best_marathon_s,
  coalesce(raw->'splitSummaries', '[]'::jsonb) as parts,
  (raw->>'startLatitude')::numeric as start_lat,
  (raw->>'startLongitude')::numeric as start_lon
from public.activities;

create policy "owner removes coach notes" on public.coach_notes for delete to authenticated
  using ((select public.is_owner()));
