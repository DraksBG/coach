import type { Data } from '@/data/ports';
import type { Activity, ActivityDetail, SessionDetail } from '@/data/types';
import { allRows, first } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const COLUMNS = 'id, sport, name, started_at, local_date, duration_s, distance_m, avg_hr, load';
const DETAIL = `${COLUMNS}, max_hr, elevation_m, calories, cadence, avg_power, aerobic_effect, anaerobic_effect, effect_label, zone1_s, zone2_s, zone3_s, zone4_s, zone5_s, best_1k_s, best_5k_s, best_10k_s, best_half_s, best_marathon_s, stride_cm, ground_contact_ms, vertical_ratio, balance_left, norm_power, gap_speed, battery_change, power1_s, power2_s, power3_s, power4_s, power5_s`;
const LAST_DAY = '9999-12-31';

const between = (from: string, to: string) =>
	allRows<Activity>((start, end) =>
		supabase()
			.from('activities')
			.select(COLUMNS)
			.gte('local_date', from)
			.lte('local_date', to)
			.order('started_at', { ascending: false })
			.range(start, end),
	);

export const activities: Data['activities'] = {
	since: (date) => between(date, LAST_DAY),
	between,
	debrief: async (id) =>
		first<{ body: string }>(await supabase().from('session_debriefs').select('body').eq('activity_id', id))
			?.body ?? null,
	detail: async (id) =>
		first<SessionDetail>(await supabase().from('activity_details').select(`${DETAIL}, parts`).eq('id', id)),
	details: (since) =>
		allRows<ActivityDetail>((start, end) =>
			supabase()
				.from('activity_details')
				.select(DETAIL)
				.gte('local_date', since)
				.order('started_at', { ascending: false })
				.range(start, end),
		),
};
