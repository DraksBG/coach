import { test } from 'node:test';
import assert from 'node:assert/strict';
import { imageBlocks } from './images.ts';

const picture = { type: 'image/jpeg', data: 'aGVsbG8=' };

test('pictures become image blocks for the model', () => {
	assert.deepEqual(imageBlocks([picture]), [
		{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: 'aGVsbG8=' } },
	]);
	assert.deepEqual(imageBlocks(undefined), []);
});

test('too many, too large, the wrong kind or not base64 are refused', () => {
	assert.throws(() => imageBlocks(Array.from({ length: 5 }, () => picture)), /at most 4/);
	assert.throws(() => imageBlocks([{ type: 'image/gif', data: 'aGVsbG8=' }]));
	assert.throws(() => imageBlocks([{ type: 'image/jpeg', data: 'a'.repeat(600_001) }]));
	assert.throws(() => imageBlocks([{ type: 'image/jpeg', data: '<script>' }]));
});
