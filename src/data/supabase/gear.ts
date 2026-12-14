import type { Data } from '@/data/ports';
import type { Gear } from '@/data/types';
import { toSnake } from '@/data/supabase/caseKeys';
import { done, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const COLUMNS = 'id, name, sport, started_on, start_km, limit_km, retired_on';

export const gear: Data['gear'] = {
	all: async () => rows<Gear>(await supabase().from('gear').select(COLUMNS).order('started_on')),
	add: async (item) => done(await supabase().from('gear').insert(toSnake(item))),
	retire: async (id, date) => done(await supabase().from('gear').update({ retired_on: date }).eq('id', id)),
	remove: async (id) => done(await supabase().from('gear').delete().eq('id', id)),
};
