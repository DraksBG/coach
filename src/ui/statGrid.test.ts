import { test } from 'node:test';
import assert from 'node:assert/strict';
import { columnsFor, rowsOf } from './statGrid.ts';

test('on a phone up to three values share a row', () => {
	assert.deepEqual(
		[1, 2, 3].map((count) => columnsFor(count, false)),
		[1, 2, 3],
	);
});

test('on a phone four or more values go two by two', () => {
	assert.deepEqual(
		[4, 5, 16].map((count) => columnsFor(count, false)),
		[2, 2, 2],
	);
});

test('on a wide screen up to four share a row and rows are balanced', () => {
	assert.deepEqual(
		[3, 4, 5, 6, 16].map((count) => columnsFor(count, true)),
		[3, 4, 3, 3, 4],
	);
});

test('no values need one column', () => {
	assert.equal(columnsFor(0, false), 1);
});

test('values are cut into rows of the column count', () => {
	assert.deepEqual(rowsOf(['a', 'b', 'c', 'd', 'e'], 2), [['a', 'b'], ['c', 'd'], ['e']]);
});
