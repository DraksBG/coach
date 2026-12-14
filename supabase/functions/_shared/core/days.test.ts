import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dateIn, dateOf, daysBefore, daysBetween, weekStart, windows, withWeekday } from './days.ts';

test('days before a date stays in the same month when it can', () => {
	assert.equal(daysBefore('2026-11-12', 10), '2026-11-02');
});

test('days before a date crosses months and years', () => {
	assert.equal(daysBefore('2026-11-12', 400), '2025-10-08');
});

test('days between two dates counts calendar days', () => {
	assert.equal(daysBetween('2026-10-30', '2026-11-02'), 3);
});

test('the date of a moment is its local calendar day', () => {
	assert.equal(dateOf(new Date(2026, 10, 9, 23, 30)), '2026-11-09');
});

test('the date in a time zone follows that zone, not UTC', () => {
	assert.equal(dateIn('Europe/Sofia', new Date('2026-11-12T22:30:00Z')), '2026-11-13');
});

test('a week starts on its Monday', () => {
	assert.equal(weekStart('2026-11-12'), '2026-11-09');
});

test('a Sunday belongs to the week that began six days earlier', () => {
	assert.equal(weekStart('2026-11-15'), '2026-11-09');
});

test('a range splits into windows of a given length, newest first', () => {
	assert.deepEqual(windows('2026-08-01', '2026-11-12', 60), [
		{ from: '2026-09-13', to: '2026-11-12' },
		{ from: '2026-08-01', to: '2026-09-12' },
	]);
});

test('a short range is one window', () => {
	assert.deepEqual(windows('2026-11-09', '2026-11-12', 90), [{ from: '2026-11-09', to: '2026-11-12' }]);
});

test('a date carries its weekday in front for the coach to read', () => {
	assert.equal(withWeekday('2026-11-17'), 'Tuesday 2026-11-17');
	assert.equal(withWeekday('2027-01-03'), 'Sunday 2027-01-03');
});
