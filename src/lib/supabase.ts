import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { authStorage } from '@/lib/authStorage';
import { env } from '@/lib/env';

const web = Platform.OS === 'web';

let client: SupabaseClient | null = null;

export const supabase = () => {
	client ??= createClient(env.url, env.anonKey, {
		auth: {
			storage: authStorage,
			autoRefreshToken: true,
			persistSession: true,
			detectSessionInUrl: web,
		},
	});
	return client;
};
