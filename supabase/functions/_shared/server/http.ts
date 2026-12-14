const CORS = {
	'Access-Control-Allow-Origin': '*',
	'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-sync-secret',
};

type Method = 'GET' | 'POST';
type Handler = (req: Request) => Promise<Response>;

export const fail = (status: number, message: string): never => {
	throw Object.assign(new Error(message), { status });
};

export const messageOf = (error: unknown): string =>
	error instanceof Error ? error.message : 'Something went wrong';

const statusOf = (error: unknown): number =>
	error instanceof Error && 'status' in error && typeof error.status === 'number' ? error.status : 500;

export const json = (body: unknown, status = 200): Response =>
	new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const handle = async (method: Method, handler: Handler, req: Request): Promise<Response> => {
	if (req.method === 'OPTIONS') {
		return new Response(null, { status: 204, headers: CORS });
	}
	if (req.method !== method) {
		return json({ error: `Use ${method}` }, 405);
	}
	try {
		return await handler(req);
	} catch (error) {
		console.error(error);
		return json({ error: messageOf(error) }, statusOf(error));
	}
};

export const serve = (method: Method, handler: Handler): void => {
	Deno.serve((req) => handle(method, handler, req));
};
