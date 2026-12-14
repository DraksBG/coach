import type { Data } from '@/data/ports';
import type { SyncRun } from '@/data/types';
import { invoke } from '@/data/supabase/invoke';
import { rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const RECENT_DAYS = 3;

export const sync: Data['sync'] = {
	last: async () => {
		const [run] = rows<SyncRun>(
			await supabase()
				.from('sync_runs')
				.select('finished_at')
				.eq('ok', true)
				.order('finished_at', { ascending: false })
				.limit(1),
		);
		return run ?? null;
	},
	run: () => invoke('garmin-sync', { days: RECENT_DAYS }),
};
