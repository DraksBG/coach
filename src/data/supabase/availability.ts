import type { Data } from '@/data/ports';
import type { Availability } from '@/data/types';
import { done, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

export const availability: Data['availability'] = {
	between: async (from, to) =>
		rows<Availability>(
			await supabase()
				.from('availability')
				.select('date, minutes')
				.gte('date', from)
				.lte('date', to)
				.order('date'),
		),
	set: async (date, minutes) =>
		done(
			minutes === null
				? await supabase().from('availability').delete().eq('date', date)
				: await supabase().from('availability').upsert({ date, minutes }),
		),
};
