import type { Data } from '@/data/ports';
import type { TimeOff } from '@/data/types';
import { toSnake } from '@/data/supabase/caseKeys';
import { done, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

export const timeOff: Data['timeOff'] = {
	all: async () =>
		rows<TimeOff>(
			await supabase().from('time_off').select('id, from_date, to_date, kind, note').order('from_date'),
		),
	add: async (period) => done(await supabase().from('time_off').insert(toSnake(period))),
	remove: async (id) => done(await supabase().from('time_off').delete().eq('id', id)),
};
