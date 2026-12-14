import type { Data } from '@/data/ports';
import type { Goal } from '@/data/types';
import { toSnake } from '@/data/supabase/caseKeys';
import { done, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const COLUMNS = 'id, sport, event, title, date, distance_m, target_s, note, done, priority';

export const goals: Data['goals'] = {
	all: async () => rows<Goal>(await supabase().from('goals').select(COLUMNS).order('date')),
	add: async (goal) => done(await supabase().from('goals').insert(toSnake(goal))),
	setDone: async (id, isDone) => done(await supabase().from('goals').update({ done: isDone }).eq('id', id)),
	remove: async (id) => done(await supabase().from('goals').delete().eq('id', id)),
};
