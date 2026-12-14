import { test } from 'node:test';
import assert from 'node:assert/strict';
import { splitSummary } from './summary.ts';

test('a new session splits into its headline and its steps', () => {
	assert.deepEqual(
		splitSummary('Add 2026-11-13 running "Easy run", 35 min, easy: 5 min walk\n25 min easy run\n5 min jog'),
		{
			title: 'Add 2026-11-13 running "Easy run", 35 min, easy',
			steps: ['5 min walk', '25 min easy run', '5 min jog'],
		},
	);
});

test('a removal has a headline and no steps', () => {
	assert.deepEqual(splitSummary('Remove Fri 13 Nov "Threshold intervals"'), {
		title: 'Remove Fri 13 Nov "Threshold intervals"',
		steps: [],
	});
});
