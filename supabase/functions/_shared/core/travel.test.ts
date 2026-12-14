import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adaptDays, tripLine, tripPhase } from './travel.ts';

const trip = { fromDate: '2026-12-01', toDate: '2026-12-12', shiftH: 5, place: 'Dubai' };

test('east takes a day per hour, west about two thirds, an hour needs none', () => {
	assert.equal(adaptDays(5), 5);
	assert.equal(adaptDays(-6), 5);
	assert.equal(adaptDays(1), 0);
	assert.equal(adaptDays(0), 0);
});

test('the phase counts days from arrival and ends when adapted', () => {
	assert.deepEqual(tripPhase([trip], '2026-12-03'), { trip, day: 3, days: 5 });
	assert.equal(tripPhase([trip], '2026-12-06'), null);
	assert.equal(tripPhase([trip], '2026-11-30'), null);
});

test('a short trip cannot adapt for longer than it lasts', () => {
	const short = { ...trip, toDate: '2026-12-02' };
	assert.deepEqual(tripPhase([short], '2026-12-02'), { trip: short, day: 2, days: 2 });
});

test('the line for the coach names place, shift and days', () => {
	assert.equal(
		tripLine(trip),
		'Tuesday 2026-12-01 to Saturday 2026-12-12 in Dubai, clocks 5 h ahead, about 5 days to adapt',
	);
});
