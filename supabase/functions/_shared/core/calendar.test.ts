import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monthOf, monthWeeks, shiftMonth } from './calendar.ts';

test('the month of a date is its year and month', () => {
	assert.equal(monthOf('2026-11-12'), '2026-11');
});

test('shifting a month crosses years both ways', () => {
	assert.equal(shiftMonth('2026-12', 1), '2027-01');
	assert.equal(shiftMonth('2026-01', -1), '2025-12');
});

test('a month is laid out in whole weeks from Monday', () => {
	const weeks = monthWeeks('2026-11');
	assert.equal(weeks.length, 6);
	assert.deepEqual(weeks[0], [
		'2026-10-26',
		'2026-10-27',
		'2026-10-28',
		'2026-10-29',
		'2026-10-30',
		'2026-10-31',
		'2026-11-01',
	]);
	assert.equal(weeks.at(-1)?.[0], '2026-11-30');
});

test('a month that starts on Monday has no leading days', () => {
	assert.equal(monthWeeks('2027-02')[0]?.[0], '2027-02-01');
	assert.equal(monthWeeks('2027-02').length, 4);
});
