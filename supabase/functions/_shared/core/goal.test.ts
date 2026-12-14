import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, eventOf, eventsFor, isRace, parseClock, parseDay, weeksUntil } from './goal.ts';

test('every sport offers at least one event and keys are unique', () => {
	for (const sport of ['running', 'cycling', 'swimming', 'strength', 'other'] as const) {
		assert.ok(eventsFor(sport).length > 0, sport);
	}
	assert.equal(new Set(EVENTS.map((event) => event.key)).size, EVENTS.length);
});

test('an event is found by its key', () => {
	assert.equal(eventOf('half')?.metres, 21097.5);
	assert.equal(eventOf('nothing'), null);
});

test('a target time is read as hours, minutes and seconds', () => {
	assert.equal(parseClock('1:40:00'), 6000);
	assert.equal(parseClock('45:30'), 2730);
	assert.equal(parseClock(' 3:59:59 '), 14399);
});

test('a target that is not a time is refused', () => {
	assert.equal(parseClock('fast'), null);
	assert.equal(parseClock('1:75:00'), null);
	assert.equal(parseClock(''), null);
});

test('weeks until a date round up and never go below zero', () => {
	assert.equal(weeksUntil('2026-11-12', '2026-11-19'), 1);
	assert.equal(weeksUntil('2026-11-12', '2026-11-20'), 2);
	assert.equal(weeksUntil('2026-11-12', '2026-11-01'), 0);
});

test('a day is read in ISO form or day first with dots or slashes', () => {
	assert.equal(parseDay('2027-04-18'), '2027-04-18');
	assert.equal(parseDay('18.4.2027'), '2027-04-18');
	assert.equal(parseDay(' 18/04/2027 '), '2027-04-18');
});

test('a day that does not exist is refused', () => {
	assert.equal(parseDay('2027-02-30'), null);
	assert.equal(parseDay('next spring'), null);
});

test('races have a day to peak for, the other goals do not', () => {
	assert.equal(isRace('half'), true);
	assert.equal(isRace('ironman'), true);
	assert.equal(isRace('maintain'), false);
	assert.equal(isRace('return'), false);
	assert.equal(isRace('custom'), false);
	assert.equal(isRace('unknown'), false);
});
