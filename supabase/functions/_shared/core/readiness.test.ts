import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readiness, type Night } from './readiness.ts';

const steady = (date: string): Night => ({ date, restingHr: 44, hrvMs: 80, sleepS: 7.5 * 3600 });

const month = Array.from({ length: 14 }, (_, i) => steady(`2026-10-${String(i + 15).padStart(2, '0')}`));

test('a normal night after steady weeks reads as ready', () => {
	const result = readiness([...month, steady('2026-11-12')], 0, '2026-11-12');
	assert.equal(result?.band, 'ready');
	assert.equal(result?.limiter, null);
});

test('a poor night is scored low and names what dragged it down', () => {
	const poor: Night = { date: '2026-11-12', restingHr: 52, hrvMs: 48, sleepS: 5.5 * 3600 };
	const result = readiness([...month, poor], -6, '2026-11-12');
	assert.equal(result?.band, 'recover');
	assert.equal(result?.limiter, 'hrv');
	assert.ok((result?.score ?? 100) < 40);
});

test('without a reading from last night there is no score', () => {
	assert.equal(readiness(month, 0, '2026-11-12'), null);
});

test('a night with only sleep still gives a score', () => {
	const result = readiness(
		[...month, { date: '2026-11-12', restingHr: null, hrvMs: null, sleepS: 8 * 3600 }],
		5,
		'2026-11-12',
	);
	assert.equal(result?.band, 'ready');
});

test('a first night without history is judged on sleep and form alone', () => {
	const result = readiness([steady('2026-11-12')], 0, '2026-11-12');
	assert.deepEqual(
		result?.parts.map((part) => part.key),
		['sleep', 'form'],
	);
});
