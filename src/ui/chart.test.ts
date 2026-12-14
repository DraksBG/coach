import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barRects, linePoints, pointAt, scrubIndex } from './chart.ts';

test('values spread across the width and rise with their size', () => {
	assert.equal(linePoints([0, 50, 100], 0, 100, 200, 100), '0,100 100,50 200,0');
});

test('the lowest value of the range sits on the bottom edge', () => {
	assert.equal(linePoints([50, 100], 50, 100, 200, 100), '0,100 200,0');
});

test('a flat series stays on the bottom edge', () => {
	assert.equal(linePoints([70, 70], 70, 70, 200, 100), '0,100 200,100');
});

test('a single value sits at the left edge', () => {
	assert.equal(linePoints([50], 0, 100, 200, 100), '0,50');
});

test('stacked bars share the width and stack from the bottom', () => {
	const rects = barRects(
		[
			[2, 2],
			[4, 0],
		],
		4,
		100,
		40,
		10,
	);
	assert.deepEqual(rects[0], { bar: 0, part: 0, x: 5, y: 20, width: 40, height: 20 });
	assert.deepEqual(rects[1], { bar: 0, part: 1, x: 5, y: 0, width: 40, height: 20 });
	assert.deepEqual(rects[2], { bar: 1, part: 0, x: 55, y: 0, width: 40, height: 40 });
});

test('bars without any value have no height', () => {
	assert.equal(barRects([[0]], 0, 100, 40, 0)[0]?.height, 0);
});

test('a touch on a line chart picks the nearest point', () => {
	assert.equal(scrubIndex(0, 300, 7, 'point'), 0);
	assert.equal(scrubIndex(140, 300, 7, 'point'), 3);
	assert.equal(scrubIndex(300, 300, 7, 'point'), 6);
});

test('a touch on a bar chart picks the bar under the finger', () => {
	assert.equal(scrubIndex(49, 300, 6, 'bar'), 0);
	assert.equal(scrubIndex(51, 300, 6, 'bar'), 1);
	assert.equal(scrubIndex(300, 300, 6, 'bar'), 5);
});

test('touches outside the chart stay on its edges, and an empty chart picks nothing', () => {
	assert.equal(scrubIndex(-20, 300, 7, 'point'), 0);
	assert.equal(scrubIndex(999, 300, 6, 'bar'), 5);
	assert.equal(scrubIndex(10, 300, 0, 'point'), null);
	assert.equal(scrubIndex(10, 0, 5, 'point'), null);
});

test('a point is placed by its index and value', () => {
	assert.deepEqual(pointAt([0, 50, 100], 1, 0, 100, 200, 100), { x: 100, y: 50 });
});
