import { test } from 'node:test';
import assert from 'node:assert/strict';
import { report, reportText } from './report.ts';

const sessions = [
	{ sport: 'running', localDate: '2026-10-03', durationS: 3600, distanceM: 12000, load: 110 },
	{ sport: 'trail_running', localDate: '2026-10-10', durationS: 7200, distanceM: 21000, load: 200 },
	{ sport: 'cycling', localDate: '2026-10-10', durationS: 5400, distanceM: 40000, load: 90 },
	{ sport: 'strength_training', localDate: '2026-10-12', durationS: 2700, distanceM: null, load: 40 },
	{ sport: 'running', localDate: '2026-11-01', durationS: 3000, distanceM: 10000, load: 100 },
];

const nights = [
	{ date: '2026-10-03', sleepS: 27000, hrvMs: 70 },
	{ date: '2026-10-04', sleepS: 25200, hrvMs: 80 },
	{ date: '2026-11-02', sleepS: 10000, hrvMs: 20 },
];

test('a month is summed by sport, with its longest session and recovery averages', () => {
	const data = report(sessions, nights, '2026-10-01', '2026-10-31');
	assert.deepEqual(data, {
		sessions: 4,
		hours: 5.3,
		load: 440,
		km: [
			{ sport: 'running', km: 33 },
			{ sport: 'cycling', km: 40 },
		],
		longest: { sport: 'cycling', km: 40, date: '2026-10-10' },
		activeDays: 3,
		sleepHours: 7.3,
		hrvMs: 75,
	});
});

test('the share text lists what there is and skips what is missing', () => {
	const text = reportText('October 2026', report(sessions, [], '2026-10-01', '2026-10-31'));
	assert.equal(
		text,
		[
			'October 2026',
			'4 sessions on 3 days, 5.3 hours',
			'33 km running',
			'40 km riding',
			'Longest: 40 km riding on 2026-10-10',
		].join('\n'),
	);
});
