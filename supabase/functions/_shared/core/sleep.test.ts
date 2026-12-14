import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bedtimeSpread, clock, sleepDebtMin, sleepPlan, stagesOf, type SleepNight } from './sleep.ts';

const night = (change: Partial<SleepNight>): SleepNight => ({
	date: '2026-11-13',
	sleepS: 27000,
	deepS: 5400,
	lightS: 16200,
	remS: 5400,
	awakeS: 600,
	needMin: 450,
	nextNeedMin: 430,
	bedMin: 23 * 60 + 20,
	wakeMin: 7 * 60,
	...change,
});

test('the clock wraps around midnight', () => {
	assert.equal(clock(23 * 60 + 5), '23:05');
	assert.equal(clock(1440 + 30), '00:30');
	assert.equal(clock(-45), '23:15');
});

test("tonight's bedtime is the usual wake time minus the need and time to fall asleep", () => {
	const plan = sleepPlan([night({}), night({ wakeMin: 7 * 60 + 10 }), night({ wakeMin: 6 * 60 + 50 })]);
	assert.deepEqual(plan, { needMin: 430, wakeMin: 7 * 60, bedMin: 23 * 60 + 35 });
});

test('no plan without a few nights of wake times', () => {
	assert.equal(sleepPlan([night({})]), null);
});

test('bedtimes either side of midnight count as close together', () => {
	const spread = bedtimeSpread([
		night({ bedMin: 23 * 60 + 50 }),
		night({ bedMin: 10 }),
		night({ bedMin: 0 }),
	]);
	assert.equal(spread, 8);
});

test('stages leave out the empty ones, and debt is need minus sleep', () => {
	assert.deepEqual(
		stagesOf(night({ awakeS: 0 })).map((stage) => stage.key),
		['deep', 'light', 'rem'],
	);
	assert.equal(sleepDebtMin(night({})), 0);
	assert.equal(sleepDebtMin(night({ sleepS: 21600 })), 90);
	assert.equal(sleepDebtMin(night({ needMin: null })), null);
});
