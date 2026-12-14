import { test } from 'node:test';
import assert from 'node:assert/strict';
import { choiceArg, idArg, intArg, rangeArg, textArg } from './args.ts';

test('a missing range covers the default number of days up to today', () => {
	assert.deepEqual(rangeArg({}, '2026-11-12', 28), { from: '2026-10-15', to: '2026-11-12' });
});

test('a given range is kept', () => {
	const input = { from: '2026-09-01', to: '2026-09-30' };
	assert.deepEqual(rangeArg(input, '2026-11-12', 28), input);
});

test('a range may reach back as far as the history goes', () => {
	assert.equal(rangeArg({ from: '2020-01-01' }, '2026-11-12', 28).from, '2020-01-01');
});

test('a malformed date is refused', () => {
	assert.throws(() => rangeArg({ from: 'last week' }, '2026-11-12', 28), /from must be a date/);
});

test('a whole number is clamped to its limits', () => {
	assert.equal(intArg(500, 8, 1, 52), 52);
});

test('a missing whole number takes the default', () => {
	assert.equal(intArg(undefined, 8, 1, 52), 8);
});

test('text is trimmed and cut to its limit', () => {
	assert.equal(textArg('  knee  ', 3), 'kne');
});

test('an id must be a positive whole number', () => {
	assert.throws(() => idArg('12'), /id must be a number/);
});

test('a choice outside the list is refused with the list', () => {
	assert.throws(
		() => choiceArg('brutal', 'intensity', ['easy', 'hard']),
		/intensity must be one of: easy, hard/,
	);
});
