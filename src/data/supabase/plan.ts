import type { Data } from '@/data/ports';
import type { Planned } from '@/data/types';
import { done, first, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const COLUMNS = 'id, date, sport, title, details, duration_min, intensity, source';

export const plan: Data['plan'] = {
	between: async (from, to) =>
		rows<Planned>(
			await supabase()
				.from('planned_sessions')
				.select(COLUMNS)
				.gte('date', from)
				.lte('date', to)
				.order('date')
				.order('id'),
		),
	one: async (id) => first<Planned>(await supabase().from('planned_sessions').select(COLUMNS).eq('id', id)),
	move: async (id, date) =>
		done(
			await supabase()
				.from('planned_sessions')
				.update({ date, change_note: 'moved by the athlete', updated_at: new Date().toISOString() })
				.eq('id', id),
		),
	skip: async (id) => done(await supabase().from('planned_sessions').delete().eq('id', id)),
};
