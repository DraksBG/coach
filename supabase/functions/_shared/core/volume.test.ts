import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filledMonths, filledWeeks, monthStart, sumTotals, volumeBy, weeklyVolume } from './volume.ts';

const run = (date: string, metres: number) => ({
	date,
	sport: 'trail_running',
	seconds: 3600,
	metres,
	load: 100,
});

test('efforts are totalled per week and sport family', () => {
	const weeks = weeklyVolume([
		run('2026-11-09', 10000),
		run('2026-11-11', 5000),
		{ date: '2026-11-12', sport: 'indoor_cycling', seconds: 1800, metres: 0, load: 40 },
		run('2026-11-02', 8000),
	]);
	assert.deepEqual(
		weeks.map((week) => week.week),
		['2026-11-02', '2026-11-09'],
	);
	assert.deepEqual(weeks[1]?.sports.running, { sessions: 2, seconds: 7200, metres: 15000, load: 200 });
	assert.equal(weeks[1]?.sports.cycling?.seconds, 1800);
});

test('weeks without training are filled in as empty', () => {
	const filled = filledWeeks(
		weeklyVolume([run('2026-10-27', 5000), run('2026-11-10', 5000)]),
		'2026-10-26',
		'2026-11-12',
	);
	assert.deepEqual(
		filled.map((week) => [week.week, Object.keys(week.sports).length]),
		[
			['2026-10-26', 1],
			['2026-11-02', 0],
			['2026-11-09', 1],
		],
	);
});

test('a week sums over its sports', () => {
	const [week] = weeklyVolume([
		run('2026-11-09', 10000),
		{ date: '2026-11-10', sport: 'lap_swimming', seconds: 1800, metres: 1500, load: 30 },
	]);
	assert.deepEqual(sumTotals(Object.values(week?.sports ?? {})), {
		sessions: 2,
		seconds: 5400,
		metres: 11500,
		load: 130,
	});
});

test('efforts can be totalled per month, with empty months filled in', () => {
	const months = filledMonths(
		volumeBy([run('2026-08-30', 5000), run('2026-11-02', 5000), run('2026-11-20', 5000)], monthStart),
		'2026-08-15',
		'2026-11-12',
	);
	assert.deepEqual(
		months.map((month) => [month.week, month.sports.running?.sessions ?? 0]),
		[
			['2026-08-01', 1],
			['2026-09-01', 0],
			['2026-10-01', 0],
			['2026-11-01', 2],
		],
	);
});
