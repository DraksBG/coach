import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acceptAll, decide } from './decide.ts';
import { memoryStore } from './memoryStore.ts';
import type { CoachStore, Planned, ProposalDraft, SessionFields } from './store.ts';

const today = '2026-11-17';
const ANSWERED = 'That change has already been answered';
const PASSED = 'That proposal no longer applies: its day has passed.';
const GONE = 'That proposal no longer applies: the session it changes is no longer in the plan.';

const run = (id: number, date: string): Planned => ({
	id,
	date,
	sport: 'running',
	title: 'Easy run',
	details: '',
	duration_min: 40,
	intensity: 'easy',
	source: 'coach',
	change_note: '',
});

const FULL_DAY = '2026-11-25';

const setup = () =>
	memoryStore(
		{
			sessions: [],
			nights: [],
			thresholds: null,
			notes: [],
			plan: [
				run(1, '2026-11-16'),
				run(2, '2026-11-19'),
				run(3, FULL_DAY),
				run(4, FULL_DAY),
				run(5, FULL_DAY),
			],
			proposals: [],
		},
		today,
	);

const swim = (date: string): SessionFields => ({
	date,
	sport: 'swimming',
	title: 'Easy swim',
	details: '400 m easy',
	duration_min: 30,
	intensity: 'easy',
	source: 'coach',
});

const add = (date: string, batch = 'a'): ProposalDraft => ({
	action: 'add',
	plan_id: null,
	change: swim(date),
	summary: `Add "Easy swim" on ${date}: 400 m easy`,
	reason: 'test',
	batch,
});

const change = (plan_id: number, patch: Partial<SessionFields>): ProposalDraft => ({
	action: 'update',
	plan_id,
	change: patch,
	summary: `Change "Easy run" on plan ${plan_id}: ${JSON.stringify(patch)}`,
	reason: 'test',
	batch: 'a',
});

const removal = (plan_id: number): ProposalDraft => ({
	action: 'remove',
	plan_id,
	change: {},
	summary: `Remove "Easy run" on plan ${plan_id}`,
	reason: 'test',
	batch: 'a',
});

const statuses = (store: CoachStore, ids: readonly number[]) =>
	Promise.all(ids.map(async (id) => (await store.proposal(id))?.status));

const swims = async (store: CoachStore) =>
	(await store.plan('2026-11-01', '2026-12-31')).filter((session) => session.title === 'Easy swim').length;

const rejections = (results: readonly PromiseSettledResult<unknown>[]) =>
	results.flatMap((result) =>
		result.status === 'rejected' && result.reason instanceof Error ? [result.reason.message] : [],
	);

test('a proposal changes status only from the status the caller expects', async () => {
	const store = setup();
	const card = await store.propose(add('2026-11-20'));
	assert.equal(await store.markProposal(card.id, 'declined', 'accepted'), false);
	assert.equal(await store.markProposal(card.id, 'pending', 'accepted'), true);
	assert.equal(await store.markProposal(card.id, 'pending', 'replaced'), false);
	assert.deepEqual(await statuses(store, [card.id]), ['accepted']);
});

test('accepting a move of a session whose day has passed clears the card and says why', async () => {
	const store = setup();
	const card = await store.propose(change(1, { date: '2026-11-20' }));
	await assert.rejects(decide(store, card.id, true, today), { message: PASSED });
	assert.deepEqual(await statuses(store, [card.id]), ['replaced']);
	assert.equal((await store.planned(1))?.date, '2026-11-16');
});

test('accepting a change of a deleted session clears the card and says why', async () => {
	const store = setup();
	const card = await store.propose(change(2, { intensity: 'hard' }));
	await store.removePlanned(2);
	await assert.rejects(decide(store, card.id, true, today), { message: GONE });
	assert.deepEqual(await statuses(store, [card.id]), ['replaced']);
});

test('two accepts of one card at the same time add the session once', async () => {
	const store = setup();
	const card = await store.propose(add('2026-11-20'));
	const results = await Promise.allSettled([
		decide(store, card.id, true, today),
		decide(store, card.id, true, today),
	]);
	assert.equal(await swims(store), 1);
	assert.deepEqual(rejections(results), [ANSWERED]);
});

test('accept all racing a single accept adds the session once', async () => {
	const store = setup();
	const card = await store.propose(add('2026-11-20'));
	await Promise.allSettled([decide(store, card.id, true, today), acceptAll(store, [card.id], today)]);
	assert.equal(await swims(store), 1);
	assert.deepEqual(await statuses(store, [card.id]), ['accepted']);
});

test('a card whose change cannot be applied goes back to waiting', async () => {
	const store = setup();
	const card = await store.propose(add(FULL_DAY));
	await assert.rejects(decide(store, card.id, true, today), /three sessions/);
	assert.deepEqual(await statuses(store, [card.id]), ['pending']);
});

test('accept all accepts only the cards it was given', async () => {
	const store = setup();
	const first = await store.propose(add('2026-11-20'));
	const second = await store.propose(add('2026-11-21'));
	const unseen = await store.propose(add('2026-11-22', 'scheduled'));
	assert.deepEqual(await acceptAll(store, [first.id, second.id], today), { accepted: 2, failed: [] });
	assert.deepEqual(await statuses(store, [first.id, second.id, unseen.id]), [
		'accepted',
		'accepted',
		'pending',
	]);
});

test('accept all carries on past a failure and names the card that failed and why', async () => {
	const store = setup();
	const full = await store.propose(add(FULL_DAY));
	const fine = await store.propose(add('2026-11-21'));
	assert.deepEqual(await acceptAll(store, [full.id, fine.id], today), {
		accepted: 1,
		failed: [
			{
				id: full.id,
				title: `Add "Easy swim" on ${FULL_DAY}`,
				problem: 'That day already has three sessions',
			},
		],
	});
	assert.deepEqual(await statuses(store, [full.id, fine.id]), ['pending', 'accepted']);
});

test('accept all applies cards in the order they were filed and reports a change of a session it removed', async () => {
	const store = setup();
	const gone = await store.propose(removal(2));
	const eased = await store.propose(change(2, { intensity: 'hard' }));
	assert.deepEqual(await acceptAll(store, [eased.id, gone.id], today), {
		accepted: 1,
		failed: [{ id: eased.id, title: 'Change "Easy run" on plan 2', problem: GONE }],
	});
	assert.equal(await store.planned(2), null);
	assert.deepEqual(await statuses(store, [gone.id, eased.id]), ['accepted', 'replaced']);
});

test('accept all clears the cards whose day has passed, given or not', async () => {
	const store = setup();
	const given = await store.propose(add('2026-11-10'));
	const other = await store.propose(add('2026-11-11'));
	const fine = await store.propose(add('2026-11-20'));
	assert.deepEqual(await acceptAll(store, [given.id, fine.id], today), {
		accepted: 1,
		failed: [{ id: given.id, title: 'Add "Easy swim" on 2026-11-10', problem: PASSED }],
	});
	assert.deepEqual(await statuses(store, [given.id, other.id, fine.id]), [
		'replaced',
		'replaced',
		'accepted',
	]);
});

test('accept all reports a card that was answered after the screen showed it', async () => {
	const store = setup();
	const card = await store.propose(add('2026-11-20'));
	await decide(store, card.id, false, today);
	assert.deepEqual(await acceptAll(store, [card.id], today), {
		accepted: 0,
		failed: [{ id: card.id, title: 'Add "Easy swim" on 2026-11-20', problem: ANSWERED }],
	});
	assert.equal(await swims(store), 0);
});
