import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decisionOf } from './request.ts';

test('an id with accept answers one proposal', () => {
	assert.deepEqual(decisionOf({ id: 4, accept: true }), { id: 4, accept: true });
	assert.deepEqual(decisionOf({ id: 4, accept: false }), { id: 4, accept: false });
});

test('a list of ids accepts those proposals', () => {
	assert.deepEqual(decisionOf({ ids: [3, 1] }), { ids: [3, 1] });
});

test('the old accept-everything request is refused, and all no longer overrides a single answer', () => {
	assert.throws(() => decisionOf({ all: true }), /id must be a number/);
	assert.deepEqual(decisionOf({ all: true, id: 2, accept: false }), { id: 2, accept: false });
});

test('a single answer needs a proposal id and a yes or no', () => {
	assert.throws(() => decisionOf({ accept: true }), /id must be a number/);
	assert.throws(() => decisionOf({ id: 0, accept: true }), /id must be a number/);
	assert.throws(() => decisionOf({ id: 4 }), /accept must be true or false/);
	assert.throws(() => decisionOf({ id: 4, accept: 'yes' }), /accept must be true or false/);
	assert.throws(() => decisionOf(undefined), /id must be a number/);
});

test('ids must be one to fifty positive whole numbers', () => {
	for (const ids of [
		[],
		'all',
		[1, 0],
		[1, -2],
		[1.5],
		['1'],
		[null],
		Array.from({ length: 51 }, (_, i) => i + 1),
	]) {
		assert.throws(() => decisionOf({ ids }), /ids|every id/, JSON.stringify(ids));
	}
	assert.equal(
		(decisionOf({ ids: Array.from({ length: 50 }, (_, i) => i + 1) }) as { ids: number[] }).ids.length,
		50,
	);
});

test('ids and a single id together are refused', () => {
	assert.throws(() => decisionOf({ ids: [1], id: 1, accept: true }), /either id or ids/);
});
