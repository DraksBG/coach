import { test } from 'node:test';
import assert from 'node:assert/strict';
import { currentFive, racePredictions, trainingPaces } from './paces.ts';

const paces = trainingPaces(1500);
const of = (key: string) => paces.find((pace) => pace.key === key) ?? { fast: 0, slow: 0 };

test('interval pace sits around 5 km pace', () => {
	assert.equal(of('interval').fast, 294);
	assert.equal(of('interval').slow, 303);
});

test('paces get slower from repetition to easy, each a range', () => {
	const order = ['repetition', 'interval', 'threshold', 'marathon', 'easy'].map((key) => of(key).fast);
	assert.deepEqual(
		order,
		[...order].sort((a, b) => a - b),
	);
	assert.ok(paces.every((pace) => pace.slow > pace.fast));
});

test('race predictions start from the 5 km time itself', () => {
	const [five, ten, half, marathon] = racePredictions(1500);
	assert.equal(five?.seconds, 1500);
	assert.equal(ten?.seconds, 3127);
	assert.ok((half?.seconds ?? 0) < (marathon?.seconds ?? 0));
});

test('a 5 km time typed by the athlete wins over recent efforts', () => {
	assert.equal(currentFive(1400, [{ metres: 5000, seconds: 1500 }]), 1400);
});

test('without a typed time the best recent effort sets it, and no efforts means none', () => {
	assert.equal(
		currentFive(null, [
			{ metres: 5000, seconds: 1500 },
			{ metres: 10000, seconds: 3000 },
		]),
		1439,
	);
	assert.equal(currentFive(null, []), null);
});
