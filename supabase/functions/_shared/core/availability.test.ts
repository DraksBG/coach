import { test } from 'node:test';
import assert from 'node:assert/strict';
import { availabilityLine, nextState, stateOf } from './availability.ts';

test('a day without an entry is free, zero minutes is no training', () => {
	assert.equal(stateOf(undefined), 'free');
	assert.equal(stateOf(0), 'none');
	assert.equal(stateOf(45), 'short');
});

test('tapping a day cycles free, short, no training and back', () => {
	assert.equal(nextState('free').key, 'short');
	assert.equal(nextState('short').key, 'none');
	assert.equal(nextState('none').key, 'free');
});

test('the coach reads each limited day as one line', () => {
	assert.equal(
		availabilityLine({ date: '2026-11-17', minutes: 0 }),
		'Tuesday 2026-11-17: no training possible',
	);
	assert.equal(availabilityLine({ date: '2026-11-18', minutes: 45 }), 'Wednesday 2026-11-18: at most 45 min');
});
