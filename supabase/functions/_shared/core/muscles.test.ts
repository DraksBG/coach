import { test } from 'node:test';
import assert from 'node:assert/strict';
import { muscleLoad, musclesOf } from './muscles.ts';

test('an exercise name maps to the muscles it mainly works', () => {
	assert.deepEqual(musclesOf('Back Squat'), ['Quads', 'Glutes']);
	assert.deepEqual(musclesOf('Romanian deadlift'), ['Hamstrings', 'Glutes', 'Back']);
	assert.deepEqual(musclesOf('Pull-up'), ['Back', 'Arms']);
	assert.deepEqual(musclesOf('Leg curl'), ['Hamstrings']);
	assert.deepEqual(musclesOf('Juggling'), []);
});

test('each muscle counts its sets this week and says whether it is rested', () => {
	const today = '2026-11-13';
	const load = muscleLoad(
		[
			{ date: '2026-11-12', exercise: 'Squat' },
			{ date: '2026-11-12', exercise: 'Squat' },
			{ date: '2026-11-09', exercise: 'Pull-up' },
			{ date: '2026-10-20', exercise: 'Bench press' },
		],
		today,
	);
	const of = (muscle: string) => load.find((row) => row.muscle === muscle);
	assert.deepEqual([of('Quads')?.sets, of('Quads')?.state], [2, 'rest']);
	assert.deepEqual([of('Back')?.sets, of('Back')?.state], [1, 'ready']);
	assert.deepEqual([of('Chest')?.sets, of('Chest')?.state, of('Chest')?.last], [0, 'due', '2026-10-20']);
	assert.deepEqual([of('Calves')?.sets, of('Calves')?.state], [0, 'due']);
});
