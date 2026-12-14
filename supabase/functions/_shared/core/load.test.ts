import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dailyStress, trainingLoad } from './load.ts';

test('a first day of training builds fitness slowly and fatigue quickly', () => {
	const [day] = trainingLoad([{ date: '2026-11-01', stress: 42 }]);
	assert.deepEqual(day, { date: '2026-11-01', fitness: 1, fatigue: 6, form: 0 });
});

test('form is the previous day fitness minus fatigue', () => {
	const days = trainingLoad([
		{ date: '2026-11-01', stress: 42 },
		{ date: '2026-11-02', stress: 0 },
	]);
	assert.equal(days[1]?.form, -5);
});

test('steady training brings fitness to the daily stress', () => {
	const steady = Array.from({ length: 400 }, (_, i) => ({ date: `day-${i}`, stress: 50 }));
	const last = trainingLoad(steady).at(-1);
	assert.ok(last && Math.abs(last.fitness - 50) < 0.5);
});

test('workouts on the same day add up', () => {
	const days = dailyStress(
		[
			{ date: '2026-11-02', stress: 40 },
			{ date: '2026-11-02', stress: 25 },
		],
		'2026-11-02',
		'2026-11-02',
	);
	assert.deepEqual(days, [{ date: '2026-11-02', stress: 65 }]);
});

test('days without a workout count as zero stress', () => {
	const days = dailyStress([{ date: '2026-11-03', stress: 30 }], '2026-11-01', '2026-11-03');
	assert.deepEqual(days, [
		{ date: '2026-11-01', stress: 0 },
		{ date: '2026-11-02', stress: 0 },
		{ date: '2026-11-03', stress: 30 },
	]);
});

test('workouts outside the range are left out', () => {
	const days = dailyStress([{ date: '2026-10-31', stress: 80 }], '2026-11-01', '2026-11-01');
	assert.deepEqual(days, [{ date: '2026-11-01', stress: 0 }]);
});
