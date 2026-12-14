import type { Data } from '@/data/ports';
import { DEFAULT_SETTINGS, type Settings } from '@/data/types';
import { toSnake } from '@/data/supabase/caseKeys';
import { done, first } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const COLUMNS = 'days_per_week, long_day, strength_per_week, race_5k_s';

export const settings: Data['settings'] = {
	get: async () =>
		first<Settings>(await supabase().from('athlete_settings').select(COLUMNS)) ?? DEFAULT_SETTINGS,
	save: async (next) =>
		done(
			await supabase()
				.from('athlete_settings')
				.upsert({ id: true, ...toSnake(next), updated_at: new Date().toISOString() }),
		),
};
