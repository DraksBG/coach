import { test } from 'node:test';
import assert from 'node:assert/strict';
import { byExercise, exerciseNames, lastSession, progress, setLine } from './strength.ts';

const sets = [
	{ date: '2026-11-04', exercise: 'Squat', reps: 8, weightKg: 60 },
	{ date: '2026-11-04', exercise: 'Squat', reps: 8, weightKg: 62.5 },
	{ date: '2026-11-11', exercise: 'squat ', reps: 6, weightKg: 65 },
	{ date: '2026-11-11', exercise: 'Pull-up', reps: 10, weightKg: 0 },
];

test('a set reads as reps and weight, or reps alone without weight', () => {
	assert.equal(setLine({ reps: 8, weightKg: 62.5 }), '8 × 62.5 kg');
	assert.equal(setLine({ reps: 10, weightKg: 0 }), '10 reps');
});

test('exercise names are listed once, most recent first, ignoring case', () => {
	assert.deepEqual(exerciseNames(sets), ['squat ', 'Pull-up']);
});

test('last time is the latest earlier day of that exercise', () => {
	assert.deepEqual(
		lastSession(sets, 'Squat', '2026-11-11').map((set) => set.weightKg),
		[60, 62.5],
	);
	assert.deepEqual(lastSession(sets, 'Deadlift', '2026-11-11'), []);
});

test('sets are grouped by exercise', () => {
	assert.deepEqual(
		byExercise(sets.filter((set) => set.date === '2026-11-11')).map((group) => group.sets.length),
		[1, 1],
	);
});

test('progress is the best estimated one-rep max of each day, weighted lifts only', () => {
	assert.deepEqual(progress(sets), [
		{
			exercise: 'squat ',
			points: [
				{ date: '2026-11-04', value: 79.2 },
				{ date: '2026-11-11', value: 78 },
			],
		},
	]);
});
