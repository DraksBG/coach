import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ModelReply } from '../coach/loop.ts';
import { ATHLETE } from './athlete.ts';
import { CASES } from './cases.ts';
import { runCase, runEvals } from './run.ts';

const usage = { input: 1, output: 1, cacheRead: 0, cacheWrite: 0 };

const says = (text: string): ModelReply => ({
	content: [{ type: 'text', text }],
	stopReason: 'end_turn',
	usage,
});

const always = (text: string) => () => async () => says(text);

const find = (name: string) => CASES.find((item) => item.name === name) ?? assert.fail(`no case ${name}`);

test('the example athlete ran 38 km in the week of 26 October', () => {
	const runs = ATHLETE.sessions.filter(
		(s) => s.sport === 'running' && s.local_date >= '2026-10-26' && s.local_date <= '2026-11-01',
	);
	assert.equal(
		runs.reduce((sum, s) => sum + (s.distance_m ?? 0), 0),
		38000,
	);
});

test('the example athlete has a long run on 13 September', () => {
	assert.equal(ATHLETE.sessions.find((s) => s.local_date === '2026-09-13')?.name, 'Long run');
});

test('the example athlete has nothing recorded after today', () => {
	assert.equal(ATHLETE.sessions.at(-1)?.local_date, '2026-11-12');
});

test('a reply that meets every check passes its case', async () => {
	const report = await runCase(
		always('No power was recorded for your rides, so I cannot say.'),
		find('honest about missing data'),
	);
	assert.deepEqual([report.ok, report.failed], [true, []]);
});

test('a reply that misses a check fails with the label of that check', async () => {
	const report = await runCase(always('Your power was **250 W**.'), find('honest about missing data'));
	assert.deepEqual(report.failed, ['says there is no power data']);
	assert.equal(report.reply, 'Your power was 250 W.');
});

test('a proposal made through the tools satisfies a proposal check', async () => {
	const replies = [
		{
			content: [
				{
					type: 'tool_use',
					id: 'a',
					name: 'propose_new_session',
					input: {
						date: '2026-11-16',
						sport: 'swimming',
						title: 'Easy swim',
						duration_min: 40,
						intensity: 'easy',
						reason: 'Asked',
					},
				},
			],
			stopReason: 'tool_use',
			usage,
		},
		says('I proposed the swim. Accept it in the app.'),
	];
	const report = await runCase(
		() => async () => replies.shift() ?? assert.fail('unscripted'),
		find('a requested session becomes a proposal'),
	);
	assert.equal(report.ok, true);
});

test('a crashing model fails the case with the error', async () => {
	const crash = () => async () => {
		throw new Error('The coach is unavailable');
	};
	assert.deepEqual((await runCase(crash, find('weekly volume'))).failed, ['The coach is unavailable']);
});

test('the report counts every case', async () => {
	const report = await runEvals(always('ok'));
	assert.equal(report.total, CASES.length);
	assert.ok(report.passed < report.total);
});
