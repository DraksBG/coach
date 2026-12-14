import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partRows } from './parts.ts';

test('a structured workout lists its interval parts in session order', () => {
	const rows = partRows([
		{ splitType: 'RWD_RUN', noOfSplits: 3, distance: 5000, duration: 1500 },
		{ splitType: 'INTERVAL_RECOVERY', noOfSplits: 10, distance: 1922, duration: 830.49 },
		{ splitType: 'INTERVAL_ACTIVE', noOfSplits: 10, distance: 1802.4, duration: 541.9 },
		{ splitType: 'INTERVAL_WARMUP', noOfSplits: 1, distance: 2000, duration: 700 },
	]);
	assert.deepEqual(
		rows.map((row) => `${row.label} ${row.count} ${row.metres} ${row.seconds}`),
		['Warm-up 1 2000 700', 'Work 10 1802 542', 'Recovery 10 1922 830'],
	);
});

test('an unstructured session shows running, walking and standing', () => {
	const rows = partRows([
		{ splitType: 'RWD_STAND', noOfSplits: 2, duration: 40 },
		{ splitType: 'RWD_RUN', noOfSplits: 3, distance: 8000, duration: 2700 },
	]);
	assert.deepEqual(
		rows.map((row) => row.label),
		['Running', 'Standing'],
	);
});

test('unknown kinds and empty parts are left out', () => {
	assert.deepEqual(partRows([{ splitType: 'CLIMB_ACTIVE', duration: 90 }, { splitType: 'RWD_WALK' }]), []);
});
