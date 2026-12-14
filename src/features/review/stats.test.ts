import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ActivityDetail } from '@/data/types';
import { reviewStats } from './stats.ts';

const base: ActivityDetail = {
	id: 1,
	sport: 'running',
	name: 'Morning run',
	startedAt: '2026-11-10T06:00:00Z',
	localDate: '2026-11-10',
	durationS: 3000,
	distanceM: 10000,
	avgHr: 158,
	load: 150,
	maxHr: null,
	elevationM: null,
	calories: null,
	cadence: null,
	avgPower: null,
	aerobicEffect: null,
	anaerobicEffect: null,
	effectLabel: null,
	zone1S: null,
	zone2S: null,
	zone3S: null,
	zone4S: null,
	zone5S: null,
	best1kS: null,
	best5kS: null,
	best10kS: null,
	bestHalfS: null,
	bestMarathonS: null,
	strideCm: null,
	groundContactMs: null,
	verticalRatio: null,
	balanceLeft: null,
	normPower: null,
	gapSpeed: null,
	batteryChange: null,
	power1S: null,
	power2S: null,
	power3S: null,
	power4S: null,
	power5S: null,
};

const labels = (activity: ActivityDetail) =>
	reviewStats(activity).map((stat) => `${stat.label} ${stat.value}`);

test('a run shows pace per kilometre and leaves out missing readings', () => {
	assert.deepEqual(labels(base), [
		'Distance 10.0\u00a0km',
		'Time 50:00',
		'Load 150',
		'Average pace 5:00 /km',
		'Average heart rate 158 bpm',
	]);
});

test('a ride shows speed and a swim shows pace per 100 metres', () => {
	assert.ok(
		labels({ ...base, sport: 'indoor_cycling', distanceM: 30000, durationS: 3600 }).includes(
			'Average speed 30.0 km/h',
		),
	);
	assert.ok(
		labels({ ...base, sport: 'lap_swimming', distanceM: 1500, durationS: 1800 }).includes(
			'Average pace 2:00 /100 m',
		),
	);
});

test('a strength session has no distance and no pace', () => {
	assert.deepEqual(labels({ ...base, sport: 'strength_training', distanceM: null }), [
		'Time 50:00',
		'Load 150',
		'Average heart rate 158 bpm',
	]);
});

test('running form readings follow the main stats when the watch recorded them', () => {
	const labels = reviewStats({
		...base,
		gapSpeed: 3.5,
		strideCm: 112,
		verticalRatio: 8.2,
		batteryChange: -12,
	}).map((stat) => `${stat.label}: ${stat.value}`);
	assert.ok(labels.includes('Grade-adjusted pace: 4:46 /km'));
	assert.ok(labels.includes('Stride length: 1.12 m'));
	assert.ok(labels.includes('Vertical ratio: 8.2%'));
	assert.ok(labels.includes('Body Battery: −12'));
});
