import type { Data } from '@/data/ports';
import type { Feedback } from '@/data/types';
import { toSnake } from '@/data/supabase/caseKeys';
import { done, first } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

export const feedback: Data['feedback'] = {
	of: async (activityId) =>
		first<Feedback>(
			await supabase()
				.from('session_feedback')
				.select('activity_id, feel, note')
				.eq('activity_id', activityId),
		),
	save: async (entry) =>
		done(
			await supabase()
				.from('session_feedback')
				.upsert({ ...toSnake(entry), updated_at: new Date().toISOString() }),
		),
};
