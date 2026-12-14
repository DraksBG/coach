import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zoneShares, zoneTotals } from './zones.ts';

test('zone seconds are summed over sessions, missing readings as zero', () => {
	assert.deepEqual(
		zoneTotals([
			[60, 120, null, 30, 0],
			[null, 60, 60, null, 10],
		]),
		[60, 180, 60, 30, 10],
	);
});

test('shares add up to one and are zero without any time', () => {
	assert.deepEqual(zoneShares([50, 100, 50, 0, 0]), [0.25, 0.5, 0.25, 0, 0]);
	assert.deepEqual(zoneShares([0, 0, 0, 0, 0]), [0, 0, 0, 0, 0]);
});
