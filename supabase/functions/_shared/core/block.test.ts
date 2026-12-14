import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockWeeks, raceSplits } from './block.ts';

const phases = (today: string, race: string) => blockWeeks(today, race).map((week) => week.phase);

test('a long block runs base, build, peak, then a two-week taper', () => {
	const list = phases('2026-11-13', '2027-04-18');
	assert.equal(list.length, 23);
	assert.deepEqual(list.slice(-5), ['peak', 'peak', 'peak', 'taper', 'taper']);
	assert.equal(list[0], 'base');
	assert.equal(list.filter((phase) => phase === 'build').length, 7);
});

test('a race two weeks away is all taper', () => {
	assert.deepEqual(phases('2026-11-13', '2026-11-22'), ['taper', 'taper']);
});

test('race splits are even, every five kilometres and at the finish', () => {
	assert.deepEqual(
		raceSplits(6000, 21097.5, 5000).map((split) => split.seconds),
		[1422, 2844, 4266, 5688, 6000],
	);
});
