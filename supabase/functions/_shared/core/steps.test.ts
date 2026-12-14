import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sessionSteps } from './steps.ts';

test('each line of the details is a step with its minutes', () => {
	assert.deepEqual(sessionSteps('Warm-up 12 min easy\nCool-down 10 min'), [
		{ text: 'Warm-up 12 min easy', seconds: 720 },
		{ text: 'Cool-down 10 min', seconds: 600 },
	]);
});

test('repeats are unrolled into numbered reps', () => {
	assert.deepEqual(sessionSteps('5 x 6 min at threshold'), [
		{ text: 'Rep 1 of 5: 6 min at threshold', seconds: 360 },
		{ text: 'Rep 2 of 5: 6 min at threshold', seconds: 360 },
		{ text: 'Rep 3 of 5: 6 min at threshold', seconds: 360 },
		{ text: 'Rep 4 of 5: 6 min at threshold', seconds: 360 },
		{ text: 'Rep 5 of 5: 6 min at threshold', seconds: 360 },
	]);
});

test('repeats with a recovery alternate work and rest', () => {
	const steps = sessionSteps('3 × 4 min hard, 2 min jog between');
	assert.deepEqual(
		steps.map((step) => step.seconds),
		[240, 120, 240, 120, 240],
	);
	assert.equal(steps[1]?.text, 'Recovery: 2 min jog');
});

test('a step without a time has no countdown, and seconds are understood', () => {
	assert.deepEqual(sessionSteps('Squat 3 sets of 8\n\nPlank 45 sec'), [
		{ text: 'Squat 3 sets of 8', seconds: null },
		{ text: 'Plank 45 sec', seconds: 45 },
	]);
});

test('sentences on one line are split into steps', () => {
	assert.equal(sessionSteps('Warm up 10 min. Then 20 min steady. Cool down 5 min.').length, 3);
});
