import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';
import { env } from './env.ts';
import { fail } from './http.ts';

export type Db = SupabaseClient;
type Result = { data: unknown; error: { message: string } | null };

let client: Db | undefined;

const secretKey = (): string => {
	const keys: { default?: string } = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
	return keys.default ?? env('SUPABASE_SERVICE_ROLE_KEY');
};

export const admin = (): Db =>
	(client ??= createClient(env('SUPABASE_URL'), secretKey(), {
		auth: { persistSession: false, autoRefreshToken: false },
	}));

export const unwrap = <T = unknown>(result: Result): T =>
	result.error ? fail(500, result.error.message) : (result.data as T);

const bearer = (req: Request): string => req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ?? '';

const isOwner = async (token: string): Promise<boolean> => {
	const { data } = await admin().auth.getUser(token);
	if (!data.user) {
		return false;
	}
	const owner = unwrap<{ user_id: string } | null>(
		await admin().from('owner').select('user_id').eq('user_id', data.user.id).maybeSingle(),
	);
	return owner !== null;
};

const hasSecret = async (secret: string): Promise<boolean> =>
	unwrap<boolean>(await admin().rpc('sync_secret_ok', { secret }));

export const authorise = async (req: Request): Promise<void> => {
	const secret = req.headers.get('x-sync-secret') ?? '';
	const allowed = secret ? await hasSecret(secret) : await isOwner(bearer(req));
	if (!allowed) {
		fail(401, 'Sign in as the owner first');
	}
};
