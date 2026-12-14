import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chunkKey, formatPointer, joinChunks, nextGeneration, parsePointer, splitChunks } from './chunks.ts';

const bytes = (text: string) => Buffer.byteLength(text, 'utf8');

test('a short value stays in one chunk', () => {
	assert.deepEqual(splitChunks('abc', 10), ['abc']);
});

test('a long value is split into chunks no larger than the limit that join back to the value', () => {
	const value = 'x'.repeat(4500);
	const parts = splitChunks(value, 2000);
	assert.equal(parts.length, 3);
	assert.ok(parts.every((part) => bytes(part) <= 2000));
	assert.equal(joinChunks(parts), value);
});

test('multi-byte characters count by their UTF-8 size and are never cut in half', () => {
	const value = 'Ж€😀a'.repeat(300);
	const parts = splitChunks(value, 100);
	assert.ok(parts.every((part) => bytes(part) <= 100));
	assert.ok(parts.every((part) => !/[\uD800-\uDBFF]$/.test(part)));
	assert.equal(joinChunks(parts), value);
});

test('joining gives nothing when a chunk is missing', () => {
	assert.equal(joinChunks(['ab', null, 'cd']), null);
});

test('joining no chunks gives nothing', () => {
	assert.equal(joinChunks([]), null);
});

test('a pointer is written as its generation and chunk count', () => {
	assert.equal(formatPointer({ generation: 'b', count: 3 }), 'b:3');
});

test('a written pointer reads back as the same pointer', () => {
	assert.deepEqual(parsePointer(formatPointer({ generation: 'a', count: 2 })), { generation: 'a', count: 2 });
});

test('a missing or broken pointer reads as nothing stored', () => {
	for (const raw of [null, '', 'a', 'c:2', 'a:0', 'a:-1', 'a:1.5', 'a:x', 'a:2:3', '3']) {
		assert.equal(parsePointer(raw), null);
	}
});

test('a write goes to the other generation than the one in use', () => {
	assert.equal(nextGeneration({ generation: 'a', count: 2 }), 'b');
	assert.equal(nextGeneration({ generation: 'b', count: 1 }), 'a');
});

test('the first write goes to the first generation', () => {
	assert.equal(nextGeneration(null), 'a');
});

test('chunk keys keep only the characters the keychain accepts', () => {
	assert.equal(chunkKey('sb-abc-auth-token', 'a.0'), 'sb-abc-auth-token.a.0');
	assert.equal(chunkKey('sb:a/b token', 'pointer'), 'sb_a_b_token.pointer');
});
