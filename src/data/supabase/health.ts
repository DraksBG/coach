import type { Data } from '@/data/ports';
import type { HealthDay, HealthDetail } from '@/data/types';
import { allRows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const NIGHT = 'date, resting_hr, hrv_ms, sleep_s, sleep_score';
const DETAIL = `${NIGHT}, stress_avg, battery_high, battery_low, battery_charged, battery_drained, respiration, spo2, steps, deep_s, light_s, rem_s, awake_s, need_min, next_need_min, bed_min, wake_min, sleep_respiration, sleep_stress`;

export const health: Data['health'] = {
	details: (date) =>
		allRows<HealthDetail>((start, end) =>
			supabase().from('daily_health').select(DETAIL).gte('date', date).order('date').range(start, end),
		),
	since: (date) =>
		allRows<HealthDay>((start, end) =>
			supabase().from('daily_health').select(NIGHT).gte('date', date).order('date').range(start, end),
		),
};
