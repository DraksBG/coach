import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	clock,
	dayLabel,
	duration,
	fullDate,
	hours,
	km,
	longDay,
	monthLabel,
	pace,
	signed,
	sleepTime,
	stamp,
} from './format.ts';

test('distance shows as kilometres with one decimal', () => {
	assert.equal(km(11804.3), '11.8\u00a0km');
});

test('a distance of a hundred kilometres or more drops the decimal', () => {
	assert.equal(km(190040), '190\u00a0km');
	assert.equal(km(99960), '100\u00a0km');
});

test('a duration under an hour shows minutes and seconds', () => {
	assert.equal(duration(2530.4), '42:10');
});

test('a duration over an hour shows hours', () => {
	assert.equal(duration(3624.5), '1:00:25');
});

test('a positive number carries a plus sign', () => {
	assert.equal(signed(4.4), '+4');
});

test('a negative number carries a minus sign', () => {
	assert.equal(signed(-12.6), '−13');
});

test('a day shows as weekday, day and month', () => {
	assert.equal(dayLabel('2026-11-10'), 'Tue 10 Nov');
});

test('a long day spells the weekday and month', () => {
	assert.equal(longDay('2026-11-12'), 'Thursday, 12 November');
});

test('a clock time shows hours and minutes', () => {
	assert.equal(clock(new Date(2026, 10, 12, 7, 5)), '07:05');
});

test('pace is minutes and seconds per kilometre', () => {
	assert.equal(pace(269.4), '4:29 /km');
});

test('sleep is hours and minutes', () => {
	assert.equal(sleepTime(7.7 * 3600), '7h 42m');
});

test('a month is named with its year', () => {
	assert.equal(monthLabel('2026-11'), 'November 2026');
});

test('a full date carries the year', () => {
	assert.equal(fullDate('2027-04-18'), '18 Apr 2027');
});

test('hours keep one decimal', () => {
	assert.equal(hours(5400), '1.5\u00a0h');
});

test('a moment today reads as today with its time, an earlier one with its day', () => {
	const moment = new Date(2026, 10, 13, 9, 40);
	assert.equal(stamp(moment, '2026-11-13'), 'Today 09:40');
	assert.equal(stamp(moment, '2026-11-14'), 'Fri 13 Nov 09:40');
});
