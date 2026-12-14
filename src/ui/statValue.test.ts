import { test } from 'node:test';
import assert from 'node:assert/strict';
import { statParts } from './statValue.ts';

const TIED = '\u00a0';

const shown = (value: string) => {
	const { runs, under } = statParts(value);
	return { runs: runs.map((run) => `${run.number ? '#' : '_'}${run.text}`), under };
};

test('a number keeps its short unit beside it, tied so it never breaks', () => {
	assert.deepEqual(shown('190 km'), { runs: ['#190', `_${TIED}km`], under: null });
	assert.deepEqual(shown(`18.5${TIED}h`), { runs: ['#18.5', `_${TIED}h`], under: null });
	assert.deepEqual(shown('5:45 /km'), { runs: ['#5:45', `_${TIED}/km`], under: null });
});

test('a time of day or a duration stays one number', () => {
	assert.deepEqual(shown('1:44:12'), { runs: ['#1:44:12'], under: null });
	assert.deepEqual(shown('7.2%'), { runs: ['#7.2%'], under: null });
});

test('hours and minutes show both numbers with small units between them', () => {
	assert.deepEqual(shown('8h 06m'), { runs: ['#8', `_h${TIED}`, '#06', '_m'], under: null });
});

test('a long unit moves under the number', () => {
	assert.deepEqual(shown('1.20 m per beat'), { runs: ['#1.20'], under: 'm per beat' });
	assert.deepEqual(shown('1:52 /100 m'), { runs: ['#1:52'], under: '/100 m' });
});

test('signs belong to the number', () => {
	assert.deepEqual(shown('+0.0 kg'), { runs: ['#+0.0', `_${TIED}kg`], under: null });
	assert.deepEqual(shown('−12'), { runs: ['#−12'], under: null });
});

test('two numbers with a separator keep the separator small', () => {
	assert.deepEqual(shown('49.5 / 50.5'), { runs: ['#49.5', `_${TIED}/${TIED}`, '#50.5'], under: null });
});

test('a value without digits shows as it is', () => {
	assert.deepEqual(shown('–'), { runs: ['#–'], under: null });
});
