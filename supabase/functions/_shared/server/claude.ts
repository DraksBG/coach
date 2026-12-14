import type { Model } from '../core/coach/loop.ts';
import { env } from './env.ts';
import { fail } from './http.ts';

const ENDPOINT = 'https://api.anthropic.com/v1/messages';
const VERSION = '2026-10-21';
const TIMEOUT_MS = 90_000;
const RETRY_STATUS = [429, 500, 502, 503, 529];
const RETRY_AFTER_MS = [1000, 4000];

type Config = { model: string; maxTokens: number; tools: readonly object[] };

type Body = {
	content?: { type: string }[];
	stop_reason?: string;
	usage?: {
		input_tokens?: number;
		output_tokens?: number;
		cache_read_input_tokens?: number;
		cache_creation_input_tokens?: number;
	};
	error?: { message?: string };
};

const post = (body: object): Promise<Response> =>
	fetch(ENDPOINT, {
		method: 'POST',
		headers: {
			'content-type': 'application/json',
			'x-api-key': env('ANTHROPIC_API_KEY'),
			'anthropic-version': VERSION,
		},
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(TIMEOUT_MS),
	});

const send = async (body: object, attempt = 0): Promise<Response> => {
	const res = await post(body);
	const wait = RETRY_AFTER_MS[attempt];
	if (!RETRY_STATUS.includes(res.status) || wait === undefined) {
		return res;
	}
	await new Promise((resolve) => setTimeout(resolve, wait));
	return send(body, attempt + 1);
};

export const makeClaude =
	({ model, maxTokens, tools }: Config) =>
	(system: string): Model =>
	async (messages, allowTools) => {
		const res = await send({
			model,
			max_tokens: maxTokens,
			system,
			messages,
			tools,
			tool_choice: { type: allowTools ? 'auto' : 'none' },
			cache_control: { type: 'ephemeral' },
		});
		const body: Body = await res.json().catch(() => ({}));
		if (!res.ok) {
			return fail(502, `The coach is unavailable: ${body.error?.message ?? res.status}`);
		}
		return {
			content: body.content ?? [],
			stopReason: body.stop_reason ?? '',
			usage: {
				input: body.usage?.input_tokens ?? 0,
				output: body.usage?.output_tokens ?? 0,
				cacheRead: body.usage?.cache_read_input_tokens ?? 0,
				cacheWrite: body.usage?.cache_creation_input_tokens ?? 0,
			},
		};
	};
