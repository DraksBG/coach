import { retrying } from '../core/retry.ts';
import { env } from './env.ts';
import { fail } from './http.ts';

const BASE = 'https://personal.connectapi.garmin.com';
const TOKEN_PATH = '/personalapitoken-service/personal-api/personal-api-key/token';
const TIMEOUT_MS = 20_000;
const RETRY_WAITS_MS = [1000, 4000];
const BUSY = 429;

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

const asked = (url: string, init: RequestInit): Promise<Response> =>
	retrying(
		() => fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }),
		(res) => res.status >= 500 || res.status === BUSY,
		RETRY_WAITS_MS,
		sleep,
	);
const REFUSED = [401, 403];

export type Garmin = (path: string, params?: Record<string, string | number>) => Promise<unknown>;

const token = async (): Promise<string> => {
	const res = await asked(`${BASE}${TOKEN_PATH}`, {
		method: 'POST',
		headers: { Authorization: `ApiKey ${env('GARMIN_PERSONAL_API_KEY')}` },
	});
	if (!res.ok) {
		const problem = REFUSED.includes(res.status) ? 'refused the API key' : 'did not hand out a token';
		return fail(502, `Garmin ${problem} (${res.status})`);
	}
	return (await res.text()).trim();
};

export const garmin = async (): Promise<Garmin> => {
	const bearer = await token();
	return async (path, params = {}) => {
		const query = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
		const res = await asked(`${BASE}${path}${query.size ? `?${query}` : ''}`, {
			headers: { Accept: 'application/json', Authorization: `Bearer ${bearer}` },
		});
		if (!res.ok) {
			return fail(502, `Garmin ${path} failed (${res.status})`);
		}
		const body = await res.text();
		return body ? JSON.parse(body) : null;
	};
};
