import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysBefore } from './days.ts';
import { illnessSigns, type Vitals } from './wellness.ts';

const steady = (last: string, count: number): Vitals[] =>
	Array.from({ length: count }, (_, index) => ({
		date: daysBefore(last, count - index),
		restingHr: 45,
		hrvMs: 78,
		sleepRespiration: 12,
		spo2: 96,
	}));

const today = '2026-11-13';

const withLatest = (change: Partial<Vitals>): Vitals[] => [
	...steady(today, 14),
	{ date: today, restingHr: 45, hrvMs: 78, sleepRespiration: 12, spo2: 96, ...change },
];

test('one reading off is not enough', () => {
	assert.deepEqual(illnessSigns(withLatest({ restingHr: 51 }), today), []);
});

test('two readings off together are reported by name', () => {
	assert.deepEqual(illnessSigns(withLatest({ restingHr: 51, sleepRespiration: 13.4 }), today), [
		'Breathing rate in sleep is up',
		'Resting heart rate is up',
	]);
});

test('stale readings and short histories raise nothing', () => {
	const stale = withLatest({ restingHr: 51, hrvMs: 50 }).map((day) => ({
		...day,
		date: daysBefore(day.date, 5),
	}));
	assert.deepEqual(illnessSigns(stale, today), []);
	assert.deepEqual(illnessSigns(withLatest({ restingHr: 51, hrvMs: 50 }).slice(-4), today), []);
});
