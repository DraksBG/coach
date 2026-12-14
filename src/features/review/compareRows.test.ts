import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Activity } from '@/data/types';
import { compareRows } from './compareRows.ts';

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

test('each fact is shown for both sessions', () => {
	const rows = compareRows(session({}), session({ durationS: 3120, avgHr: 156 }));
	assert.deepEqual(
		rows.map((row) => `${row.label}: ${row.now} | ${row.before}`),
		[
			'Distance: 10.0\u00a0km | 10.0\u00a0km',
			'Time: 50:00 | 52:00',
			'Average pace: 5:00 /km | 5:12 /km',
			'Average heart rate: 150 bpm | 156 bpm',
			'Per heartbeat: 1.33 m | 1.23 m',
		],
	);
});

test('a ride is compared by speed, a swim by pace per 100 m', () => {
	const ride = session({ sport: 'cycling', distanceM: 40000, durationS: 5400 });
	assert.deepEqual(
		compareRows(ride, ride)
			.map((row) => `${row.label}: ${row.now}`)
			.slice(2, 3),
		['Average speed: 26.7 km/h'],
	);
	const swim = session({ sport: 'lap_swimming', distanceM: 1500, durationS: 1800 });
	assert.equal(compareRows(swim, swim)[2]?.now, '2:00 /100 m');
});

test('a missing heart rate reads as no data', () => {
	const rows = compareRows(session({ avgHr: null }), session({}));
	assert.equal(rows.at(-1)?.now, 'No data');
});
