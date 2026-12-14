import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toActivity } from './garminActivity.ts';

const run = {
	activityId: 21093847561,
	activityName: 'Plovdiv Running',
	startTimeLocal: '2026-11-10 07:41:12',
	startTimeGMT: '2026-11-10 05:41:12',
	activityType: { typeKey: 'running', parentTypeId: 17 },
	distance: 11804.3,
	duration: 3624.5,
	averageHR: 152,
	maxHR: 171,
	activityTrainingLoad: 142.6,
};

test('a Garmin activity becomes an activity row', () => {
	assert.deepEqual(toActivity(run), {
		id: 21093847561,
		sport: 'running',
		name: 'Plovdiv Running',
		started_at: '2026-11-10T05:41:12Z',
		local_date: '2026-11-10',
		duration_s: 3624.5,
		distance_m: 11804.3,
		avg_hr: 152,
		max_hr: 171,
		load: 142.6,
		raw: run,
	});
});

test('missing heart rate and distance stay empty', () => {
	const strength = {
		...run,
		activityType: { typeKey: 'strength_training' },
		distance: undefined,
		averageHR: null,
	};
	const row = toActivity(strength);
	assert.equal(row?.distance_m, null);
	assert.equal(row?.avg_hr, null);
});

test('an item without an id or start time is skipped', () => {
	assert.equal(toActivity({ activityName: 'Broken' }), null);
});

test('an unknown sport is kept as other', () => {
	assert.equal(toActivity({ ...run, activityType: undefined })?.sport, 'other');
});
