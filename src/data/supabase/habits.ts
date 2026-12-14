import type { Data } from '@/data/ports';
import type { HabitEntry } from '@/data/types';
import { done, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

export const habits: Data['habits'] = {
	since: async (date) =>
		rows<HabitEntry>(
			await supabase().from('habit_log').select('date, habit').gte('date', date).order('date'),
		),
	set: async (date, habit, on) =>
		done(
			on
				? await supabase().from('habit_log').upsert({ date, habit })
				: await supabase().from('habit_log').delete().eq('date', date).eq('habit', habit),
		),
};
