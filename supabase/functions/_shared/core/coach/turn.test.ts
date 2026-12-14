import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Message, ModelReply } from './loop.ts';
import { memoryStore } from './memoryStore.ts';
import { coachTurn } from './turn.ts';

const usage = { input: 1, output: 1, cacheRead: 0, cacheWrite: 0 };

const store = () =>
	memoryStore(
		{
			sessions: [],
			nights: [{ date: '2026-11-11', resting_hr: 43, hrv_ms: 99, sleep_s: null, sleep_score: null }],
			thresholds: null,
			notes: [],
			plan: [],
			proposals: [],
		},
		'2026-11-12',
	);

test('the model is briefed with the rules and the athlete snapshot', async () => {
	let briefing = '';
	const makeModel = (system: string) => {
		briefing = system;
		return async (): Promise<ModelReply> => ({
			content: [{ type: 'text', text: 'Hello' }],
			stopReason: 'end_turn',
			usage,
		});
	};
	await coachTurn({ store: store(), today: '2026-11-12', makeModel }, [{ role: 'user', content: 'Hi' }]);
	assert.ok(briefing.includes('You are the personal coach'));
	assert.ok(briefing.includes('2026-11-11 resting HR 43, HRV 99 ms'));
});

test('a tool the model calls acts on the athlete store', async () => {
	const data = store();
	const replies: ModelReply[] = [
		{
			content: [{ type: 'tool_use', id: 'a', name: 'remember_note', input: { note: 'Goal: sub 1:40 half' } }],
			stopReason: 'tool_use',
			usage,
		},
		{ content: [{ type: 'text', text: 'Saved.' }], stopReason: 'end_turn', usage },
	];
	const makeModel = () => async (_messages: readonly Message[]) =>
		replies.shift() ?? assert.fail('unscripted call');
	const result = await coachTurn({ store: data, today: '2026-11-12', makeModel }, [
		{ role: 'user', content: 'x' },
	]);
	assert.equal(result.text, 'Saved.');
	assert.equal((await data.notes())[0]?.note, 'Goal: sub 1:40 half');
});

const scripted = (replies: ModelReply[]) => () => async () =>
	replies.shift() ?? assert.fail('unscripted call');

const swim = {
	date: '2026-11-16',
	sport: 'swimming',
	title: 'Easy swim',
	duration_min: 30,
	intensity: 'easy',
	reason: 'Asked',
};

test('each answer starts by clearing the cards whose day has passed', async () => {
	const data = store();
	const past = await data.propose({
		action: 'add',
		plan_id: null,
		change: {
			date: '2026-11-10',
			sport: 'swimming',
			title: 'Easy swim',
			duration_min: 30,
			intensity: 'easy',
		},
		summary: 'Add "Easy swim"',
		reason: 'test',
		batch: 'old',
	});
	const makeModel = scripted([{ content: [{ type: 'text', text: 'Hello' }], stopReason: 'end_turn', usage }]);
	await coachTurn({ store: data, today: '2026-11-12', makeModel }, [{ role: 'user', content: 'Hi' }]);
	assert.equal((await data.proposal(past.id))?.status, 'replaced');
});

test('the proposals of one answer carry that answer’s batch', async () => {
	const data = store();
	const makeModel = scripted([
		{
			content: [{ type: 'tool_use', id: 'a', name: 'propose_new_session', input: swim }],
			stopReason: 'tool_use',
			usage,
		},
		{ content: [{ type: 'text', text: 'Proposed.' }], stopReason: 'end_turn', usage },
	]);
	await coachTurn({ store: data, today: '2026-11-12', makeModel, batch: 'evening' }, [
		{ role: 'user', content: 'Add a swim' },
	]);
	assert.equal((await data.proposal(1))?.batch, 'evening');
});
