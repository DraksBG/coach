import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Activity } from '@/data/types';
import { efficiencyPoints } from './efficiencyPoints.ts';

const session = (change: Partial<Activity>): Activity => ({
	id: 1,
	sport: 'running',
	name: '',
	startedAt: '2026-11-10T06:00:00Z',
	localDate: '2026-11-10',
	durationS: 3000,
	distanceM: 10000,
	avgHr: 150,
	load: 100,
	...change,
});

test('runs with a heart rate become points, oldest first', () => {
	const points = efficiencyPoints([
		session({ startedAt: '2026-11-12T06:00:00Z', localDate: '2026-11-12', avgHr: 160 }),
		session({}),
	]);
	assert.deepEqual(points, [
		{ date: '2026-11-10', value: 1.33 },
		{ date: '2026-11-12', value: 1.25 },
	]);
});

test('recordings with an impossible heart rate or pace are left out', () => {
	assert.deepEqual(
		efficiencyPoints([
			session({ distanceM: 51500, durationS: 5400, avgHr: 68 }),
			session({ avgHr: 82 }),
			session({ distanceM: 10000, durationS: 1500 }),
			session({ distanceM: 3000, durationS: 3000 }),
		]),
		[],
	);
});

test('rides, short runs and runs without a heart rate are left out', () => {
	assert.deepEqual(
		efficiencyPoints([session({ sport: 'cycling' }), session({ distanceM: 2000 }), session({ avgHr: null })]),
		[],
	);
});
