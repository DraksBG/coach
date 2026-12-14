import type { Data } from '@/data/ports';
import type { AcceptAllResult, Proposal } from '@/data/types';
import { invoke } from '@/data/supabase/invoke';
import { rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

export const proposals: Data['proposals'] = {
	pending: async () =>
		rows<Proposal>(
			await supabase()
				.from('plan_proposals')
				.select('id, summary, reason')
				.eq('status', 'pending')
				.order('id'),
		),
	decide: (id, accept) => invoke('coach', { decide: { id, accept } }),
	acceptAll: (ids) => invoke<AcceptAllResult>('coach', { decide: { ids } }),
};
