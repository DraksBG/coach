import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysBefore } from './days.ts';
import { habitEffects } from './habits.ts';

const LAST = '2026-11-13';

const mornings = Array.from({ length: 12 }, (_, index) => ({
	date: daysBefore(LAST, 11 - index),
	hrvMs: index % 3 === 0 ? 60 : 78,
	sleepScore: index % 3 === 0 ? 70 : 84,
}));

const nightsBefore = (habit: string, picks: readonly number[]) =>
	picks.map((index) => ({ date: daysBefore(mornings[index]?.date ?? LAST, 1), habit }));

test('a habit is compared by the morning after against all other mornings', () => {
	assert.deepEqual(habitEffects(nightsBefore('alcohol', [0, 3, 6, 9]), mornings), [
		{ habit: 'alcohol', days: 4, hrv: -18, sleep: -14 },
	]);
});

test('a habit logged fewer than three times shows no effect yet', () => {
	assert.deepEqual(habitEffects(nightsBefore('sauna', [0, 3]), mornings), []);
});
