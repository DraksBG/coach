import type { Data } from '@/data/ports';
import type { CoachNote } from '@/data/types';
import { done, rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

export const notes: Data['notes'] = {
	all: async () =>
		rows<CoachNote>(await supabase().from('coach_notes').select('id, created_on, note').order('id')),
	remove: async (id) => done(await supabase().from('coach_notes').delete().eq('id', id)),
};
