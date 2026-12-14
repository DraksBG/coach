const values = {
	EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
	EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

const missing = Object.entries(values)
	.filter(([, value]) => !value)
	.map(([name]) => name);

export const env = { url: values.EXPO_PUBLIC_SUPABASE_URL, anonKey: values.EXPO_PUBLIC_SUPABASE_ANON_KEY };

export const envProblem = missing.length
	? `The app cannot start because these settings are missing: ${missing.join(', ')}. Add them to .env and start the app again.`
	: null;
