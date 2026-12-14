import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retrying, syncDue } from './retry.ts';

const noWait = async () => undefined;

test('a call that keeps failing in a way worth retrying is tried again, then gives its last answer', async () => {
	const answers = [504, 503, 200];
	const waited: number[] = [];
	const result = await retrying(
		async () => answers.shift() ?? 0,
		(status) => status >= 500,
		[1000, 3000],
		async (ms) => {
			waited.push(ms);
		},
	);
	assert.equal(result, 200);
	assert.deepEqual(waited, [1000, 3000]);
});

test('it stops after the last wait and returns the failing answer', async () => {
	let calls = 0;
	const result = await retrying(
		async () => ((calls += 1), 504),
		(status) => status >= 500,
		[1, 1],
		noWait,
	);
	assert.equal(result, 504);
	assert.equal(calls, 3);
});

test('an answer not worth retrying is returned at once', async () => {
	let calls = 0;
	const result = await retrying(
		async () => ((calls += 1), 401),
		(status) => status >= 500,
		[1, 1],
		noWait,
	);
	assert.equal(result, 401);
	assert.equal(calls, 1);
});

test('a thrown error is retried and thrown only when the tries run out', async () => {
	let calls = 0;
	const flaky = async () => {
		calls += 1;
		if (calls < 3) {
			throw new Error('timed out');
		}
		return 200;
	};
	assert.equal(await retrying(flaky, () => false, [1, 1], noWait), 200);
	await assert.rejects(
		retrying(
			async () => Promise.reject(new Error('down')),
			() => false,
			[1],
			noWait,
		),
		/down/,
	);
});

test('a sync is due when the last good one is older than five minutes or missing', () => {
	const now = Date.parse('2026-11-13T14:10:00Z');
	assert.equal(syncDue(null, now), true);
	assert.equal(syncDue('2026-11-13T14:00:00Z', now), true);
	assert.equal(syncDue('2026-11-13T14:06:30Z', now), false);
});
