import { test } from 'node:test';
import assert from 'node:assert/strict';
import { weatherAdvice, weatherLine, type Forecast } from './weather.ts';

const day = (change: Partial<Forecast>): Forecast => ({
	date: '2026-07-01',
	maxC: 18,
	minC: 9,
	rainMm: 0,
	windKmh: 10,
	...change,
});

test('a mild day needs no advice', () => {
	assert.deepEqual(weatherAdvice(day({})), []);
});

test('heat, wind and rain each add one line', () => {
	const advice = weatherAdvice(day({ maxC: 31, windKmh: 35, rainMm: 8 }));
	assert.equal(advice.length, 3);
	assert.match(advice[0] ?? '', /^Very hot/);
});

test('warm and very hot do not both apply', () => {
	assert.deepEqual(
		weatherAdvice(day({ maxC: 27 })).map((line) => line.split(':')[0]),
		['Warm'],
	);
});

test('the line names temperature, rain and wind', () => {
	assert.equal(weatherLine(day({ minC: 8.6, maxC: 17.4 })), '9 to 17 °C, dry, wind up to 10 km/h');
	assert.equal(weatherLine(day({ rainMm: 6.2 })), '9 to 18 °C, 6 mm rain, wind up to 10 km/h');
});
