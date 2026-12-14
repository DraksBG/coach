import type { CoachResult, Message } from '../core/coach/loop.ts';
import { toolSpecs } from '../core/coach/tools.ts';
import { coachTurn } from '../core/coach/turn.ts';
import { dateIn } from '../core/days.ts';
import { makeClaude } from './claude.ts';
import type { Db } from './clients.ts';
import { dbStore } from './dbStore.ts';
import { messageOf } from './http.ts';

const MODEL = 'claude-sonnet-5-5';
const MAX_TOKENS = 4000;
const TIME_ZONE = 'Europe/Sofia';

export const claudeFor = makeClaude({ model: MODEL, maxTokens: MAX_TOKENS, tools: toolSpecs });

export const today = (): string => dateIn(TIME_ZONE, new Date());

const runRow = (result: CoachResult) => ({
	ok: true,
	turns: result.turns,
	stop_reason: result.stopReason,
	steps: result.steps,
	input_tokens: result.usage.input,
	output_tokens: result.usage.output,
	cache_read_tokens: result.usage.cacheRead,
	cache_write_tokens: result.usage.cacheWrite,
});

const logRun = (db: Db, started: number, row: object) =>
	db.from('coach_runs').insert({ model: MODEL, latency_ms: Date.now() - started, ...row });

export const turn = (db: Db, messages: Message[], readOnly = false) =>
	coachTurn({ store: dbStore(db), today: today(), makeModel: claudeFor, readOnly }, messages);

export const logged = async <T>(
	db: Db,
	run: () => Promise<{ result: CoachResult; value: T }>,
): Promise<T> => {
	const started = Date.now();
	try {
		const { result, value } = await run();
		await logRun(db, started, runRow(result));
		return value;
	} catch (error) {
		await logRun(db, started, { ok: false, error: messageOf(error) });
		throw error;
	}
};
