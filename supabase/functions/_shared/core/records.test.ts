import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fastest, longest, paceCurve, plausibleSplit } from './records.ts';

const rows = [
	{ date: '2026-01-01', value: 1500 },
	{ date: '2026-03-01', value: 1400 },
	{ date: '2026-05-01', value: null },
	{ date: '2026-06-01', value: 1450 },
];

test('the fastest is the lowest reading with its date', () => {
	assert.deepEqual(fastest(rows), { date: '2026-03-01', value: 1400 });
});

test('the longest is the highest reading', () => {
	assert.deepEqual(longest(rows), { date: '2026-01-01', value: 1500 });
});

test('no readings means no record', () => {
	assert.equal(fastest([{ date: '2026-01-01', value: null }]), null);
});

test('a split faster than any runner is a GPS error and is dropped', () => {
	assert.equal(plausibleSplit(5000, 1400), 1400);
	assert.equal(plausibleSplit(5000, 300), null);
	assert.equal(plausibleSplit(5000, null), null);
});

test('the pace curve is the best time per distance inside a period', () => {
	const efforts = [
		{
			date: '2026-03-01',
			bests: [
				[1000, 250],
				[5000, 1400],
			] as const,
		},
		{
			date: '2026-06-01',
			bests: [
				[1000, 240],
				[5000, null],
			] as const,
		},
		{
			date: '2025-06-01',
			bests: [
				[1000, 230],
				[5000, 1350],
			] as const,
		},
		{
			date: '2026-07-01',
			bests: [
				[1000, 20],
				[5000, 1500],
			] as const,
		},
	];
	assert.deepEqual(paceCurve(efforts, '2026-01-01', '2026-12-31'), [
		{ metres: 1000, seconds: 240 },
		{ metres: 5000, seconds: 1400 },
	]);
	assert.deepEqual(paceCurve(efforts, '2024-01-01', '2024-12-31'), [
		{ metres: 1000, seconds: null },
		{ metres: 5000, seconds: null },
	]);
});
