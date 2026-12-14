import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chartSpec } from './chart.ts';

const input = {
	title: 'Weekly running',
	unit: 'km',
	kind: 'bar',
	labels: ['20 Oct', '27 Oct', '3 Nov'],
	series: [{ name: 'Running', values: [38, 41, 36.5] }],
};

test('a valid chart is kept as given, with line as the default kind', () => {
	assert.deepEqual(chartSpec(input), input);
	assert.equal(chartSpec({ ...input, kind: 'pie' }).kind, 'line');
});

test('a chart needs matching numbers for every label', () => {
	assert.throws(
		() => chartSpec({ ...input, series: [{ name: 'x', values: [1, 2] }] }),
		/one number per label/,
	);
	assert.throws(() => chartSpec({ ...input, series: [{ name: 'x', values: [1, 2, 'three'] }] }));
	assert.throws(() => chartSpec({ ...input, labels: ['only one'] }), /2 to 60 labels/);
	assert.throws(() => chartSpec({ ...input, series: [] }), /1 to 3 series/);
});
