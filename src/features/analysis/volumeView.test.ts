import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Activity } from '@/data/types';
import { rangeOf, volumeView } from './volumeView.ts';

const session = (id: number, localDate: string, sport = 'running'): Activity => ({
	id,
	sport,
	name: '',
	startedAt: `${localDate}T06:00:00Z`,
	localDate,
	durationS: 3600,
	distanceM: 10000,
	avgHr: null,
	load: 100,
});

const list = [
	session(1, '2026-11-10'),
	session(2, '2026-11-03', 'indoor_cycling'),
	session(3, '2026-09-20'),
	session(4, '2025-01-05'),
];

test('a six week view totals its own weeks and the six weeks before', () => {
	const view = volumeView(list, rangeOf('6w'), '2026-11-12');
	assert.equal(view.from, '2026-10-02');
	assert.equal(view.buckets.length, 7);
	assert.equal(view.total.sessions, 2);
	assert.equal(view.prior?.sessions, 1);
	assert.deepEqual(
		view.bySport.map((row) => row.sport),
		['running', 'cycling'],
	);
});

test('all time starts at the first session and counts by month without a prior period', () => {
	const view = volumeView(list, rangeOf('all'), '2026-11-12');
	assert.equal(view.from, '2025-01-05');
	assert.equal(view.buckets[0]?.week, '2025-01-01');
	assert.equal(view.total.sessions, 4);
	assert.equal(view.prior, null);
});
