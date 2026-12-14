import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formNote } from './formNote.ts';

const days = (fitnessThen: number, fitnessNow: number, form: number) =>
	Array.from({ length: 29 }, (_, i) => ({
		date: `d${i}`,
		fitness: i === 28 ? fitnessNow : fitnessThen,
		fatigue: 0,
		form: i === 28 ? form : 0,
	}));

test('rising fitness with positive form reads as fresh', () => {
	assert.equal(formNote(days(40, 52, 8)), 'Fitness is climbing and you are fresh enough for quality work.');
});

test('steady fitness with deep negative form warns about fatigue', () => {
	assert.equal(
		formNote(days(50, 51, -30)),
		'Fitness is holding and fatigue is high, so easy days come first.',
	);
});

test('falling fitness is named, and no days means no note', () => {
	assert.ok(formNote(days(50, 40, 0)).startsWith('Fitness is slipping'));
	assert.equal(formNote([]), '');
});
