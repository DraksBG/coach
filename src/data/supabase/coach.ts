import { plainText } from '@core/coach/plain';
import type { Data } from '@/data/ports';
import type { CoachMessage } from '@/data/types';
import { invoke } from '@/data/supabase/invoke';
import { rows } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const SHOWN = 100;

const MARK = '[[';

const clean = (content: string): string =>
	content
		.split('\n')
		.map((line) => (line.startsWith(MARK) ? line : plainText(line)))
		.join('\n');

export const coach: Data['coach'] = {
	messages: async () =>
		rows<CoachMessage>(
			await supabase()
				.from('coach_messages')
				.select('id, role, content, created_at')
				.eq('hidden', false)
				.order('id', { ascending: false })
				.limit(SHOWN),
		)
			.reverse()
			.map((message) => ({ ...message, content: clean(message.content) })),
	send: (text, pictures = []) => invoke('coach', { text, images: pictures }),
};
