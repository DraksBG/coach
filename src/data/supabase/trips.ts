import type { Data } from '@/data/ports';
import type { Trip } from '@/data/types';
import { toSnake } from '@/data/supabase/caseKeys';
import { done, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

export const trips: Data['trips'] = {
	all: async () =>
		rows<Trip>(
			await supabase().from('trips').select('id, from_date, to_date, shift_h, place').order('from_date'),
		),
	add: async (trip) => done(await supabase().from('trips').insert(toSnake(trip))),
	remove: async (id) => done(await supabase().from('trips').delete().eq('id', id)),
};
