import type { Data } from '@/data/ports';
import type { StrengthSet } from '@/data/types';
import { toSnake } from '@/data/supabase/caseKeys';
import { done, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

export const strength: Data['strength'] = {
	since: async (date) =>
		rows<StrengthSet>(
			await supabase()
				.from('strength_sets')
				.select('id, date, exercise, reps, weight_kg')
				.gte('date', date)
				.order('date', { ascending: false })
				.order('id'),
		),
	add: async (set) => done(await supabase().from('strength_sets').insert(toSnake(set))),
	remove: async (id) => done(await supabase().from('strength_sets').delete().eq('id', id)),
};
