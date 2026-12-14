import type { Session as SupabaseSession } from '@supabase/supabase-js';
import type { Data } from '@/data/ports';
import type { Session } from '@/data/types';
import { done, unwrap } from '@/data/supabase/result';
import { supabase } from '@/lib/supabase';

const toSession = (session: SupabaseSession | null): Session | null =>
	session ? { userId: session.user.id, email: session.user.email ?? '' } : null;

export const auth: Data['auth'] = {
	current: async () => toSession(unwrap(await supabase().auth.getSession()).session),
	onChange: (listener) => {
		const { data } = supabase().auth.onAuthStateChange((_event, session) => {
			setTimeout(() => listener(toSession(session)), 0);
		});
		return () => data.subscription.unsubscribe();
	},
	signIn: async (email, password) => done(await supabase().auth.signInWithPassword({ email, password })),
	signUp: async (email, password) => {
		const { session } = unwrap(await supabase().auth.signUp({ email, password }));
		return { needsConfirmation: !session };
	},
	signOut: async () => done(await supabase().auth.signOut()),
};
