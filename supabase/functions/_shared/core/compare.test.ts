import { test } from 'node:test';
import assert from 'node:assert/strict';
import { similarBefore } from './compare.ts';

const run = (id: number, localDate: string, distanceM: number | null, sport = 'running') => ({
	id,
	sport,
	localDate,
	distanceM,
});

test('picks the latest earlier session of the same sport and a similar distance', () => {
	const session = run(5, '2026-11-10', 10000);
	const others = [
		session,
		run(4, '2026-11-12', 10000),
		run(3, '2026-11-03', 10800),
		run(2, '2026-10-20', 9900),
		run(1, '2026-11-05', 10100, 'cycling'),
		run(6, '2026-11-08', 16000),
	];
	assert.equal(similarBefore(session, others)?.id, 3);
});

test('trail running compares with running', () => {
	assert.equal(
		similarBefore(run(2, '2026-11-10', 8000, 'trail_running'), [run(1, '2026-11-01', 8200)])?.id,
		1,
	);
});

test('nothing to compare without a distance or a similar session', () => {
	assert.equal(similarBefore(run(2, '2026-11-10', null), [run(1, '2026-11-01', 8200)]), null);
	assert.equal(similarBefore(run(2, '2026-11-10', 5000), [run(1, '2026-11-01', 8200)]), null);
});

test('sports outside the main kinds compare only with the very same sport', () => {
	const walk = run(3, '2026-11-10', 5000, 'walking');
	assert.equal(similarBefore(walk, [run(2, '2026-11-05', 5100, 'elliptical')]), null);
	assert.equal(
		similarBefore(walk, [run(2, '2026-11-05', 5100, 'elliptical'), run(1, '2026-11-01', 4900, 'walking')])
			?.id,
		1,
	);
});
