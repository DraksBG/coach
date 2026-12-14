import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FEELS, feelLabel } from './feel.ts';

test('the five feelings run from very weak to very strong', () => {
	assert.equal(FEELS.length, 5);
	assert.equal(feelLabel(1), 'Very weak');
	assert.equal(feelLabel(5), 'Very strong');
});

test('a number outside the scale has no feeling', () => {
	assert.equal(feelLabel(0), 'Unknown');
	assert.equal(feelLabel(6), 'Unknown');
});
