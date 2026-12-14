import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contrast, flatten, hueGap } from './contrast.ts';

const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual}`);

test('black on white is the largest contrast', () => {
	near(contrast('#000000', '#FFFFFF'), 21);
});

test('a colour against itself has no contrast', () => {
	near(contrast('#8E8E93', '#8E8E93'), 1);
});

test('the order of the two colours does not matter', () => {
	near(contrast('#FFFFFF', '#777777'), contrast('#777777', '#FFFFFF'));
	near(contrast('#777777', '#FFFFFF'), 4.48);
});

test('an opaque colour stays as it is on any base', () => {
	assert.equal(flatten('#0A84FF', '#000000'), '#0A84FF');
});

test('a see-through colour is mixed with what is under it', () => {
	assert.equal(flatten('#00000080', '#FFFFFF'), '#7F7F7F');
	assert.equal(flatten('#FFFFFF00', '#1C1C1E'), '#1C1C1E');
});

test('hues are compared around the colour wheel', () => {
	near(hueGap('#FF0000', '#00FF00'), 120);
	near(hueGap('#FF0000', '#FF00FF'), 60);
	near(hueGap('#0000FF', '#0000FF'), 0);
});
