import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eveningReason } from './checkin.ts';

const TODAY = '2026-11-13';

const easy = { title: 'Easy run', intensity: 'easy', duration_min: 40 };

test('an easy day tomorrow needs no evening check-in', () => {
	assert.equal(eveningReason([easy], [], TODAY), null);
	assert.equal(eveningReason([], [], TODAY), null);
});

test('a hard or long session tomorrow is a reason', () => {
	assert.equal(
		eveningReason([easy, { title: 'Threshold intervals', intensity: 'hard', duration_min: 55 }], [], TODAY),
		"tomorrow's key session is Threshold intervals, 55 min, hard",
	);
	assert.match(
		eveningReason([{ title: 'Long run', intensity: 'easy', duration_min: 120 }], [], TODAY) ?? '',
		/Long run/,
	);
});

test('a race within two days comes before anything else', () => {
	const races = [{ title: 'City 10 km', date: '2026-11-15' }];
	assert.equal(eveningReason([easy], races, TODAY), 'City 10 km is in two days');
	assert.equal(
		eveningReason([], [{ title: 'City 10 km', date: '2026-11-14' }], TODAY),
		'City 10 km is tomorrow',
	);
	assert.equal(eveningReason([], [{ title: 'City 10 km', date: '2026-11-13' }], TODAY), null);
});
