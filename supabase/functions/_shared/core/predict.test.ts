import { test } from 'node:test';
import assert from 'node:assert/strict';
import { predictTime, predictFrom } from './predict.ts';

test('the same distance predicts the same time', () => {
	assert.equal(predictTime({ metres: 10000, seconds: 3000 }, 10000), 3000);
});

test('a longer distance is predicted slower than proportional', () => {
	const half = predictTime({ metres: 10000, seconds: 3000 }, 21097.5);
	assert.ok(half > 3000 * 2.10975);
	assert.equal(Math.round(half), 6619);
});

test('the prediction comes from the effort that gives the fastest time', () => {
	const result = predictFrom(
		[
			{ metres: 5000, seconds: 1500 },
			{ metres: 10000, seconds: 2900 },
		],
		21097.5,
	);
	assert.equal(result?.from.metres, 10000);
});

test('no efforts means no prediction', () => {
	assert.equal(predictFrom([], 10000), null);
});
