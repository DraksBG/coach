import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compactShown, past, titleEdge } from './scrollEdge.ts';

const large = { text: 'Easy run', bottom: 64 };

test('nothing has passed at the top of the page', () => {
	assert.equal(past(0, 16), false);
	assert.equal(past(16, 16), false);
	assert.equal(past(17, 16), true);
});

test('the compact title waits until the whole large title block has scrolled away', () => {
	assert.equal(titleEdge(16, large), 80);
	assert.equal(past(79, titleEdge(16, large)), false);
	assert.equal(past(81, titleEdge(16, large)), true);
});

test('the compact title waits until the large title has been measured', () => {
	assert.equal(past(10_000, titleEdge(16, { text: 'Easy run', bottom: 0 })), false);
});

test('a screen without a title has no compact title', () => {
	assert.equal(compactShown({ text: '', bottom: 64 }, true), false);
});

test('a screen with a title shows it once the large title is gone', () => {
	assert.equal(compactShown(large, true), true);
	assert.equal(compactShown(large, false), false);
});
