import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acceptedAll, answered, demoProposals } from './proposals.ts';

const today = '2026-11-17';
const waiting = demoProposals(today);
const plan = [{ id: 2 }];
const GONE = 'That proposal no longer applies: the session it changes is no longer in the plan.';

const ids = (proposals: readonly { id: number }[]) => proposals.map((proposal) => proposal.id);

test('accepting a demo card keeps the others from its answer and clears the rest', () => {
	assert.deepEqual(answered(waiting, plan, 1, true), {
		waiting: waiting.filter((p) => p.id === 2),
		problem: null,
	});
});

test('declining a demo card removes only that card', () => {
	assert.deepEqual(ids(answered(waiting, plan, 2, false).waiting), [1, 3]);
});

test('accepting a demo change of a skipped session clears it and says why, as the server does', () => {
	const next = answered(waiting, [], 1, true);
	assert.deepEqual([ids(next.waiting), next.problem], [[2, 3], GONE]);
});

test('demo accept all takes only the cards given and names one it could not apply', () => {
	const next = acceptedAll(waiting, [], [1, 2]);
	assert.deepEqual(ids(next.waiting), [3]);
	assert.deepEqual(next.result.accepted, 1);
	assert.deepEqual(
		next.result.failed.map((failure) => [failure.id, failure.problem]),
		[[1, GONE]],
	);
	assert.match(next.result.failed[0]?.title ?? '', /^Change "Strength" on [A-Z][a-z]+day \d+ [A-Z][a-z]+$/);
});
