import { test } from 'node:test';
import assert from 'node:assert/strict';
import { advance, startOf, type TimerAction } from './timer.ts';

const steps = [
	{ text: 'Warm-up', seconds: 2 },
	{ text: 'Squats', seconds: null },
	{ text: 'Cool-down', seconds: 1 },
];

const play = (...actions: TimerAction[]) =>
	actions.reduce((state, action) => advance(steps, state, action), startOf(steps));

test('a session starts paused on its first step', () => {
	assert.deepEqual(startOf(steps), { index: 0, left: 2, running: false, elapsed: 0, done: false });
});

test('ticks do nothing while paused', () => {
	assert.deepEqual(play('tick', 'tick'), startOf(steps));
});

test('a timed step counts down and moves on by itself', () => {
	const state = play('toggle', 'tick', 'tick');
	assert.equal(state.index, 1);
	assert.equal(state.left, null);
	assert.equal(state.elapsed, 2);
});

test('an untimed step waits for next', () => {
	const waiting = play('toggle', 'tick', 'tick', 'tick', 'tick');
	assert.equal(waiting.index, 1);
	assert.equal(play('toggle', 'tick', 'tick', 'next').index, 2);
});

test('the last step ends the session and stops the clock', () => {
	const state = play('toggle', 'next', 'next', 'tick');
	assert.equal(state.done, true);
	assert.equal(state.running, false);
});

test('back returns to the previous step with its full time and never before the first', () => {
	assert.equal(play('next', 'back').left, 2);
	assert.equal(play('back').index, 0);
});
