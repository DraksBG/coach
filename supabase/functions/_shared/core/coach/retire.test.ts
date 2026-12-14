import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ATHLETE as athlete, TODAY as today } from '../coachEval/athlete.ts';
import { memoryStore } from './memoryStore.ts';
import { acceptAll, decide } from './decide.ts';
import { retireClashes, retireStale } from './retire.ts';
import type { CoachStore, ProposalDraft } from './store.ts';

const add = (date: string, batch: string, title = 'Easy run'): ProposalDraft => ({
	action: 'add',
	plan_id: null,
	change: {
		date,
		sport: 'running',
		title,
		details: '',
		duration_min: 35,
		intensity: 'easy',
		source: 'coach',
	},
	summary: `Add ${title}`,
	reason: 'test',
	batch,
});

const move = (plan_id: number, date: string, batch: string): ProposalDraft => ({
	action: 'update',
	plan_id,
	change: { date },
	summary: `Move to ${date}`,
	reason: 'test',
	batch,
});

const ease = (plan_id: number, batch: string): ProposalDraft => ({
	action: 'update',
	plan_id,
	change: { intensity: 'easy' },
	summary: 'Ease',
	reason: 'test',
	batch,
});

const fresh = () => memoryStore({ ...athlete, proposals: [] }, today);

const statuses = async (store: CoachStore, ids: readonly number[]) =>
	Promise.all(ids.map(async (id) => (await store.proposal(id))?.status));

const waiting = async (store: ReturnType<typeof fresh>) =>
	(await store.proposals(today)).filter((p) => p.status === 'pending').map((p) => p.id);

test('a new proposal replaces waiting ones for the same day from earlier replies', async () => {
	const store = fresh();
	const old = await store.propose(add('2026-11-20', 'monday'));
	const otherDay = await store.propose(add('2026-11-22', 'monday'));
	const next = await store.propose(add('2026-11-20', 'tuesday', 'Easy aerobic run'));
	await retireClashes(store, next, today);
	assert.deepEqual(await waiting(store), [otherDay.id, next.id]);
	assert.equal((await store.proposal(old.id))?.status, 'replaced');
});

test('proposals made together in one reply never replace each other', async () => {
	const store = fresh();
	const run = await store.propose(add('2026-11-20', 'tuesday'));
	const strength = await store.propose({ ...add('2026-11-20', 'tuesday', 'Strength'), batch: 'tuesday' });
	await retireClashes(store, strength, today);
	assert.deepEqual(await waiting(store), [run.id, strength.id]);
});

test('a new proposal replaces a waiting one for the same session on another day', async () => {
	const store = fresh();
	const moved = await store.propose(move(1, '2026-11-20', 'monday'));
	const eased = await store.propose(ease(1, 'tuesday'));
	const replaced = await retireClashes(store, eased, today);
	assert.deepEqual(
		replaced.map((proposal) => proposal.id),
		[moved.id],
	);
	assert.deepEqual(await statuses(store, [moved.id, eased.id]), ['replaced', 'pending']);
});

test('accepting one card clears the cards of older and newer replies and keeps the ones made with it', async () => {
	const store = fresh();
	const older = await store.propose(add('2026-11-24', 'monday'));
	const picked = await store.propose(add('2026-11-20', 'tuesday'));
	const sibling = await store.propose(add('2026-11-22', 'tuesday', 'Long run'));
	const newer = await store.propose(add('2026-11-26', 'wednesday'));
	await decide(store, picked.id, true, today);
	assert.deepEqual(await waiting(store), [sibling.id]);
	assert.deepEqual(await statuses(store, [older.id, picked.id, newer.id]), [
		'replaced',
		'accepted',
		'replaced',
	]);
});

test('declining a card leaves the others waiting', async () => {
	const store = fresh();
	const other = await store.propose(add('2026-11-24', 'monday'));
	const declined = await store.propose(add('2026-11-20', 'tuesday'));
	await decide(store, declined.id, false, today);
	assert.deepEqual(await waiting(store), [other.id]);
});

test('cards for days gone by, or for sessions that no longer exist, are cleared', async () => {
	const store = fresh();
	const past = await store.propose(add('2026-11-01', 'old'));
	const gone = await store.propose({
		action: 'remove',
		plan_id: 9999,
		change: {},
		summary: 'Remove',
		reason: 'test',
		batch: 'old',
	});
	const ahead = await store.propose(add('2026-11-20', 'old'));
	await retireStale(store, today);
	assert.deepEqual(await waiting(store), [ahead.id]);
	assert.deepEqual(
		[(await store.proposal(past.id))?.status, (await store.proposal(gone.id))?.status],
		['replaced', 'replaced'],
	);
});

test('a move is cleared once the day of the session it moves has passed, though its new day is ahead', async () => {
	const store = fresh();
	const moved = await store.propose(move(1, '2026-11-20', 'wednesday'));
	await retireStale(store, '2026-11-14');
	assert.equal((await store.proposal(moved.id))?.status, 'replaced');
});

test('a change or removal of a session that was deleted is cleared', async () => {
	const store = fresh();
	const moved = await store.propose(move(2, '2026-11-20', 'old'));
	const removal = await store.propose({ ...ease(2, 'old'), action: 'remove', change: {} });
	await store.removePlanned(2);
	await retireStale(store, today);
	assert.deepEqual(await statuses(store, [moved.id, removal.id]), ['replaced', 'replaced']);
});

test('a change whose new day has passed is cleared', async () => {
	const store = fresh();
	const moved = await store.propose(move(3, '2026-11-13', 'old'));
	await retireStale(store, '2026-11-14');
	assert.equal((await store.proposal(moved.id))?.status, 'replaced');
});

test('proposals for today stay waiting', async () => {
	const store = fresh();
	const added = await store.propose(add('2026-11-13', 'today'));
	const eased = await store.propose(ease(1, 'today'));
	const moved = await store.propose(move(2, '2026-11-13', 'today'));
	await retireStale(store, '2026-11-13');
	assert.deepEqual(await waiting(store), [added.id, eased.id, moved.id]);
});

test('answering a card also clears the cards whose day has passed', async () => {
	const store = fresh();
	const past = await store.propose(add('2026-11-01', 'old'));
	const other = await store.propose(add('2026-11-20', 'new'));
	await decide(store, other.id, false, today);
	assert.equal((await store.proposal(past.id))?.status, 'replaced');
});

test('clearing never overwrites an answer given while it ran', async () => {
	const store = fresh();
	const old = await store.propose(add('2026-11-20', 'monday'));
	const next = await store.propose(add('2026-11-20', 'tuesday', 'Easy aerobic run'));
	let answered = false;
	const racing: CoachStore = {
		...store,
		proposals: async (since) => {
			const rows = await store.proposals(since);
			if (!answered) {
				answered = true;
				await decide(store, old.id, true, today);
			}
			return rows;
		},
	};
	await retireClashes(racing, next, today);
	assert.equal((await store.proposal(old.id))?.status, 'accepted');
});

test('accept all takes every card it was given from every reply', async () => {
	const store = fresh();
	const first = await store.propose(add('2026-11-24', 'monday'));
	const second = await store.propose(add('2026-11-20', 'tuesday'));
	await acceptAll(store, [first.id, second.id], today);
	assert.deepEqual(await waiting(store), []);
	assert.deepEqual(
		[(await store.proposal(first.id))?.status, (await store.proposal(second.id))?.status],
		['accepted', 'accepted'],
	);
	assert.equal(
		(await store.plan('2026-11-20', '2026-11-24')).filter((p) => p.title === 'Easy run').length,
		2,
	);
});
