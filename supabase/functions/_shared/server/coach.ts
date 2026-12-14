import { eveningReason } from '../core/checkin.ts';
import { acceptAll, decide } from '../core/coach/decide.ts';
import { imageBlocks } from '../core/coach/images.ts';
import type { Block, Message } from '../core/coach/loop.ts';
import { DAILY_CHECK, eveningAsk, WEEKLY_REVIEW } from '../core/coach/prompt.ts';
import { hasAnswer } from '../core/coach/reply.ts';
import type { Decision } from '../core/coach/request.ts';
import { runEvals } from '../core/coachEval/run.ts';
import { daysBefore } from '../core/days.ts';
import { unwrap, type Db } from './clients.ts';
import { claudeFor, logged, today, turn } from './coachRun.ts';
import { dbStore } from './dbStore.ts';
import { fail } from './http.ts';

const REMEMBERED_MESSAGES = 20;

const history = async (db: Db): Promise<Message[]> =>
	unwrap<Message[]>(
		await db
			.from('coach_messages')
			.select('role, content')
			.order('id', { ascending: false })
			.limit(REMEMBERED_MESSAGES),
	).reverse();

const exchange = (db: Db, text: string, hidden: boolean, pictures: Block[] = []) =>
	logged(db, async () => {
		const content = pictures.length ? [...pictures, { type: 'text', text }] : text;
		const result = await turn(db, [...(await history(db)), { role: 'user', content }]);
		if (!hasAnswer(result.text)) {
			fail(502, 'The coach gave no answer');
		}
		const shown = pictures.length ? `${text} [${pictures.length} pictures attached]` : text;
		unwrap(
			await db.from('coach_messages').insert([
				{ role: 'user', content: shown, hidden },
				{ role: 'assistant', content: result.text, hidden: false },
			]),
		);
		return { result, value: { reply: result.text } };
	});

export const ask = (db: Db, text: string, pictures: unknown) =>
	exchange(db, text, false, imageBlocks(pictures));

export const dailyCheck = (db: Db) => exchange(db, DAILY_CHECK, true);

export const weeklyReview = (db: Db) => exchange(db, WEEKLY_REVIEW, true);

export const eveningCheck = async (db: Db) => {
	const day = today();
	const tomorrow = daysBefore(day, -1);
	const store = dbStore(db);
	const [plan, goals] = await Promise.all([store.plan(tomorrow, tomorrow), store.goals()]);
	const reason = eveningReason(plan, goals, day);
	return reason ? exchange(db, eveningAsk(reason), true) : { skipped: 'nothing key tomorrow' };
};

export const answerProposals = async (db: Db, decision: Decision) => {
	if ('ids' in decision) {
		return acceptAll(dbStore(db), decision.ids, today());
	}
	await decide(dbStore(db), decision.id, decision.accept, today());
	return { ok: true };
};

export const evaluate = () => runEvals(claudeFor);
