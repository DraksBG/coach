import { test } from 'node:test';
import assert from 'node:assert/strict';
import { failureNote } from './failures.ts';

test('nothing to say when every change was applied', () => {
	assert.equal(failureNote(undefined), null);
	assert.equal(failureNote({ accepted: 3, failed: [] }), null);
});

test('the note names each change that could not be applied and why', () => {
	assert.equal(
		failureNote({
			accepted: 1,
			failed: [
				{
					id: 1,
					title: 'Change "Strength" on Wednesday 18 November',
					problem: 'That proposal no longer applies.',
				},
				{
					id: 4,
					title: 'Add "Easy swim" on Friday 20 November',
					problem: 'That day already has three sessions',
				},
			],
		}),
		'2 changes could not be applied:\nChange "Strength" on Wednesday 18 November. That proposal no longer applies.\nAdd "Easy swim" on Friday 20 November. That day already has three sessions',
	);
});

test('one failure reads in the singular', () => {
	assert.match(
		failureNote({ accepted: 0, failed: [{ id: 1, title: 'Remove "Run"', problem: 'Gone.' }] }) ?? '',
		/^1 change could not be applied:\n/,
	);
});
