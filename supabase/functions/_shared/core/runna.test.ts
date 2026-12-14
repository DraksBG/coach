import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runnaSessions } from './runna.ts';

const event = (date: string, summary: string, description = '') => ({ date, summary, description });

const one = (summary: string, description = '') =>
	runnaSessions([event('2026-11-17', summary, description)], '2026-11-01', '2026-11-30')[0];

test('only events inside the window become sessions', () => {
	const sessions = runnaSessions(
		[event('2026-10-31', 'Easy Run'), event('2026-11-17', 'Easy Run'), event('2026-12-01', 'Easy Run')],
		'2026-11-01',
		'2026-11-30',
	);
	assert.deepEqual(
		sessions.map((session) => session.date),
		['2026-11-17'],
	);
	assert.equal(sessions[0]?.source, 'runna');
});

test('intensity follows the kind of run in the title', () => {
	assert.equal(one('Tempo Run 8km')?.intensity, 'hard');
	assert.equal(one('Long Run 18km')?.intensity, 'moderate');
	assert.equal(one('Easy Run')?.intensity, 'easy');
});

test('duration comes from the title, then the distance, then the notes', () => {
	assert.equal(one('Easy Run 45min')?.duration_min, 45);
	assert.equal(one('Long Run 1h 30m')?.duration_min, 90);
	assert.equal(one('Easy Run 8km')?.duration_min, 48);
	assert.equal(one('Easy Run', 'Run for 35 mins at a conversational pace')?.duration_min, 35);
	assert.equal(one('Easy Run')?.duration_min, 45);
});

test('gym sessions are strength, and long titles are cut to fit', () => {
	assert.equal(one('Strength: Lower Body')?.sport, 'strength');
	assert.equal(one('x'.repeat(120))?.title.length, 80);
});
