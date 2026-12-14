import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysBefore } from './days.ts';
import {
	adherence,
	daysBelow,
	efficiency,
	hrvAlert,
	normalBand,
	oneRepMax,
	skippedKinds,
} from './insight.ts';

test('adherence counts planned and done sessions per week, empty weeks included', () => {
	const weeks = adherence(
		[
			{ date: '2026-11-03', done: true },
			{ date: '2026-11-05', done: false },
			{ date: '2026-11-17', done: true },
		],
		'2026-11-02',
		'2026-11-18',
	);
	assert.deepEqual(weeks, [
		{ week: '2026-11-02', planned: 2, done: 1 },
		{ week: '2026-11-09', planned: 0, done: 0 },
		{ week: '2026-11-16', planned: 1, done: 1 },
	]);
});

test('efficiency is metres per minute for each heartbeat per minute', () => {
	assert.equal(efficiency(10000, 3000, 150), 1.33);
});

test('the normal band is the mean give or take one spread, and needs a week of readings', () => {
	assert.deepEqual(normalBand([70, 80, 70, 80, 70, 80, 70, 80]), { low: 70, high: 80 });
	assert.equal(normalBand([70, 80]), null);
});

test('days below the band count back from the latest reading', () => {
	const band = { low: 70, high: 80 };
	assert.equal(daysBelow([75, 60, 65, 62], band), 3);
	assert.equal(daysBelow([60, 75], band), 0);
});

test('one-rep max follows Epley and equals the weight for a single', () => {
	assert.equal(oneRepMax(100, 1), 100);
	assert.equal(oneRepMax(60, 8), 76);
	assert.equal(oneRepMax(100, 3), 110);
});

const nightsTo = (last: string, values: readonly number[]) =>
	values.map((value, index) => ({ date: daysBefore(last, values.length - 1 - index), value }));

const STEADY = [70, 72, 74, 71, 73, 75, 72, 70, 74, 73];

test('an alert needs three nights in a row below the normal range', () => {
	assert.equal(hrvAlert(nightsTo('2026-11-13', [...STEADY, 60, 58]), '2026-11-13'), null);
	const alert = hrvAlert(nightsTo('2026-11-13', [...STEADY, 60, 58, 57]), '2026-11-13');
	assert.equal(alert?.days, 3);
	assert.equal(alert?.latest, 57);
	assert.equal(hrvAlert(nightsTo('2026-11-13', [60, 58, 57]), '2026-11-13'), null);
});

test('the normal range comes from the nights before the last three', () => {
	const alert = hrvAlert(nightsTo('2026-11-13', [...STEADY, 60, 58, 57]), '2026-11-13');
	assert.deepEqual(alert?.band, normalBand(STEADY));
});

test('readings that stop before last night raise no alert', () => {
	assert.equal(hrvAlert(nightsTo('2026-11-10', [...STEADY, 60, 58, 57]), '2026-11-13'), null);
	assert.notEqual(hrvAlert(nightsTo('2026-11-12', [...STEADY, 60, 58, 57]), '2026-11-13'), null);
});

test('skipped kinds are counted per sport, most skipped first', () => {
	assert.deepEqual(
		skippedKinds([
			{ sport: 'running', done: true },
			{ sport: 'strength', done: false },
			{ sport: 'strength', done: false },
			{ sport: 'swimming', done: false },
		]),
		[
			{ sport: 'strength', missed: 2 },
			{ sport: 'swimming', missed: 1 },
		],
	);
});
