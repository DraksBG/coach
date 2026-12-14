import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memoryStore } from './memoryStore.ts';
import { decide } from './decide.ts';
import { toolRunner } from './tools.ts';

const today = '2026-11-12';

const planned = {
	id: 10,
	date: '2026-11-13',
	sport: 'running' as const,
	title: 'Threshold',
	details: '',
	duration_min: 60,
	intensity: 'hard' as const,
	source: 'coach' as const,
	change_note: '',
};

const setup = () => {
	const store = memoryStore(
		{ sessions: [], nights: [], thresholds: null, notes: [], plan: [planned], proposals: [] },
		today,
	);
	return { store, run: toolRunner({ store, today }) };
};

const swim = {
	date: '2026-11-16',
	sport: 'swimming',
	title: 'Easy swim',
	duration_min: 40,
	intensity: 'easy',
	reason: 'Asked',
};

test('accepting a proposed session adds it to the plan with its reason', async () => {
	const { store, run } = setup();
	await run('propose_new_session', swim);
	await decide(store, 1, true, today);
	const [added] = await store.plan('2026-11-16', '2026-11-16');
	assert.deepEqual([added?.title, added?.duration_min, added?.change_note], ['Easy swim', 40, 'Asked']);
	assert.equal((await store.proposal(1))?.status, 'accepted');
});

test('declining a proposal leaves the plan as it was', async () => {
	const { store, run } = setup();
	await run('propose_session_change', { plan_id: 10, intensity: 'easy', reason: 'Low HRV' });
	await decide(store, 1, false, today);
	assert.equal((await store.planned(10))?.intensity, 'hard');
	assert.equal((await store.proposal(1))?.status, 'declined');
});

test('accepting a proposed change applies it', async () => {
	const { store, run } = setup();
	await run('propose_session_change', {
		plan_id: 10,
		intensity: 'easy',
		date: '2026-11-14',
		reason: 'Low HRV',
	});
	await decide(store, 1, true, today);
	const changed = await store.planned(10);
	assert.deepEqual(
		[changed?.intensity, changed?.date, changed?.change_note],
		['easy', '2026-11-14', 'Low HRV'],
	);
});

test('accepting a proposed removal takes the session out of the plan', async () => {
	const { store, run } = setup();
	await run('propose_session_removal', { plan_id: 10, reason: 'Sick' });
	await decide(store, 1, true, today);
	assert.equal(await store.planned(10), null);
});

test('a proposal can be answered only once', async () => {
	const { store, run } = setup();
	await run('propose_session_removal', { plan_id: 10, reason: 'Sick' });
	await decide(store, 1, false, today);
	await assert.rejects(decide(store, 1, true, today), /already been answered/);
});

test('a proposal for a day that has passed cannot be accepted', async () => {
	const { store, run } = setup();
	await run('propose_new_session', swim);
	await assert.rejects(decide(store, 1, true, '2026-11-17'), /no longer applies: its day has passed/);
});

test('a waiting proposal is listed until it is answered', async () => {
	const { store, run } = setup();
	await run('propose_new_session', swim);
	assert.equal((await store.proposals(today)).length, 1);
});
