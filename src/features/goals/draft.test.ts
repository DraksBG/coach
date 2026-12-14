import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draftOf, EMPTY_FORM } from './draft.ts';

const TODAY = '2026-11-12';

test('a filled form becomes a goal with the event distance and target seconds', () => {
	assert.deepEqual(draftOf({ ...EMPTY_FORM, date: '18.04.2027', target: '1:40:00' }, TODAY).draft, {
		sport: 'running',
		event: 'half',
		title: 'Half marathon',
		date: '2027-04-18',
		distanceM: 21097.5,
		targetS: 6000,
		note: '',
		priority: 'A',
	});
});

test('a goal needs no target time', () => {
	assert.equal(draftOf({ ...EMPTY_FORM, date: '2027-04-18' }, TODAY).draft?.targetS, null);
});

test('a missing or past date and a malformed target are explained', () => {
	assert.equal(draftOf(EMPTY_FORM, TODAY).problem, 'Write the date as 18.04.2027.');
	assert.equal(
		draftOf({ ...EMPTY_FORM, date: '2026-01-01' }, TODAY).problem,
		'Pick a date that is still ahead.',
	);
	assert.equal(
		draftOf({ ...EMPTY_FORM, date: '2027-04-18', target: 'fast' }, TODAY).problem,
		'Write the target time as 1:40:00.',
	);
});

test('the chosen priority is kept on the goal', () => {
	assert.equal(draftOf({ ...EMPTY_FORM, date: '2027-04-18', priority: 'C' }, TODAY).draft?.priority, 'C');
});
