import { test } from 'node:test';
import assert from 'node:assert/strict';
import { snapshot } from './snapshot.ts';

const run = {
	id: 77,
	local_date: '2026-11-10',
	sport: 'running',
	name: 'Plovdiv Running',
	duration_s: 3624.5,
	distance_m: 11804.3,
	avg_hr: 152,
	load: 142.6,
};

const base = {
	today: '2026-11-12',
	form: null,
	thresholds: null,
	sessions: [],
	nights: [],
	plan: [],
	proposals: [],
	notes: [],
	goals: [],
	feelings: [],
	lifts: [],
	preferences: null,
	five: null,
	timeOff: [],
	availability: [],
	trips: [],
};

const night = { date: '2026-11-11', resting_hr: 43, hrv_ms: 99, sleep_s: 28080, sleep_score: 89 };

test('the snapshot opens with the weekday and date', () => {
	assert.ok(snapshot(base).startsWith('Today is Thursday, 2026-11-12.'));
});

test('a session shows its id, date, sport, distance, time, heart rate and load', () => {
	const text = snapshot({ ...base, sessions: [run] });
	assert.ok(
		text.includes('#77 Tuesday 2026-11-10 running "Plovdiv Running" 11.8 km, 60 min, avg HR 152, load 143'),
	);
});

test('a session without distance or heart rate leaves them out', () => {
	const gym = { ...run, sport: 'strength_training', name: 'Strength', distance_m: null, avg_hr: null };
	assert.ok(snapshot({ ...base, sessions: [gym] }).includes('strength_training "Strength" 60 min, load 143'));
});

test('form shows fitness, fatigue and their difference', () => {
	const text = snapshot({ ...base, form: { fitness: 51.6, fatigue: 47.9, form: 3.2 } });
	assert.ok(text.includes('Fitness 52, fatigue 48, form 3'));
});

test('a night shows resting heart rate, HRV and sleep', () => {
	const text = snapshot({ ...base, nights: [night] });
	assert.ok(text.includes('Wednesday 2026-11-11 resting HR 43, HRV 99 ms, sleep 7.8 h, sleep score 89'));
});

test('a night shows Body Battery only from the readings it has', () => {
	const both = snapshot({ ...base, nights: [{ ...night, battery_high: 85, battery_low: 20 }] });
	const highOnly = snapshot({ ...base, nights: [{ ...night, battery_high: 85, battery_low: null }] });
	const lowOnly = snapshot({ ...base, nights: [{ ...night, battery_high: null, battery_low: 20 }] });
	assert.ok(both.includes('Body Battery 20 to 85'));
	assert.ok(highOnly.includes('Body Battery high 85') && !highOnly.includes('Body Battery 0'));
	assert.ok(lowOnly.includes('Body Battery low 20'));
});

test('a night shows breathing rate rounded to one decimal', () => {
	const text = snapshot({ ...base, nights: [{ ...night, sleep_respiration: 13.666666 }] });
	assert.ok(text.includes('breathing 13.7 per min'));
});

test('a night without readings says so', () => {
	const empty = { date: '2026-11-11', resting_hr: null, hrv_ms: null, sleep_s: null, sleep_score: null };
	assert.ok(snapshot({ ...base, nights: [empty] }).includes('Wednesday 2026-11-11 no readings'));
});

test('a planned session shows its plan id, day, sport, length, intensity, origin and steps', () => {
	const planned = {
		id: 12,
		date: '2026-11-13',
		sport: 'running' as const,
		title: 'Threshold intervals',
		details: '5 x 6 min',
		duration_min: 60,
		intensity: 'hard' as const,
		source: 'coach' as const,
		change_note: '',
	};
	const text = snapshot({ ...base, plan: [planned] });
	assert.ok(
		text.includes(
			'plan 12 Friday 2026-11-13 running "Threshold intervals" 60 min, hard, from coach: 5 x 6 min',
		),
	);
});

test('thresholds show when Garmin has them', () => {
	const text = snapshot({ ...base, thresholds: { maxHr: 184, thresholdHr: 165 } });
	assert.ok(text.includes('Max HR 184, lactate threshold HR 165'));
});

test('a saved note shows with its id and date', () => {
	const text = snapshot({
		...base,
		notes: [{ id: 3, created_on: '2026-11-01', note: 'Runna runs on Tuesday' }],
	});
	assert.ok(text.includes('note 3 (Sunday 2026-11-01): Runna runs on Tuesday'));
});

test('empty sections say there is no data', () => {
	const text = snapshot(base);
	assert.ok(text.includes('Recorded sessions in the last 14 days:\nnone'));
	assert.ok(text.includes('Training plan, today and the next 7 days:\nnone'));
	assert.ok(text.includes('Saved notes:\nnone'));
});

const proposal = {
	id: 4,
	action: 'update' as const,
	plan_id: 12,
	change: {},
	summary: 'Change 2026-11-13 "Threshold": intensity hard to easy',
	reason: 'Low HRV',
	created_on: '2026-11-12',
};

test('a waiting proposal shows with its reason', () => {
	const text = snapshot({ ...base, proposals: [{ ...proposal, status: 'pending' }] });
	assert.ok(
		text.includes(
			'Changes waiting for the athlete to accept or decline:\nproposal 4 (Thursday 2026-11-12): Change 2026-11-13 "Threshold": intensity hard to easy. Reason: Low HRV',
		),
	);
});

test('a declined proposal shows apart from the waiting ones', () => {
	const text = snapshot({ ...base, proposals: [{ ...proposal, status: 'declined' }] });
	assert.ok(text.includes('Changes the athlete declined in the last 3 days:\nproposal 4'));
	assert.ok(text.includes('Changes waiting for the athlete to accept or decline:\nnone'));
});

test('a goal shows its event, date, weeks away and target', () => {
	const goal = {
		id: 2,
		sport: 'running' as const,
		event: 'half',
		title: 'Plovdiv Half',
		date: '2027-04-18',
		target_s: 6000,
		note: 'hilly course',
	};
	assert.ok(
		snapshot({ ...base, goals: [goal] }).includes(
			'goal 2: "Plovdiv Half" (running, half, priority A) on Sunday 2027-04-18, 23 weeks away, target 1:40:00, hilly course',
		),
	);
});

test('how a session felt and the logged strength sets are listed', () => {
	const text = snapshot({
		...base,
		feelings: [{ activity_id: 77, feel: 2, note: 'heavy legs' }],
		lifts: [
			{ date: '2026-11-11', exercise: 'Squat', reps: 8, weight_kg: 60 },
			{ date: '2026-11-11', exercise: 'Squat', reps: 6, weight_kg: 65 },
		],
	});
	assert.ok(text.includes('#77 felt weak: heavy legs'));
	assert.ok(text.includes('Wednesday 2026-11-11 Squat: 8 × 60 kg, 6 × 65 kg'));
});

test('preferences, paces and time off are spelled out for the coach', () => {
	const text = snapshot({
		...base,
		preferences: { days_per_week: 5, long_day: 7, strength_per_week: 1, race_5k_s: 1500 },
		five: 1500,
		timeOff: [{ from_date: '2026-12-20', to_date: '2026-12-27', kind: 'holiday', note: '' }],
	});
	assert.ok(text.includes('5 training days a week, the long session on Sunday, 1 strength sessions a week'));
	assert.ok(text.includes('from a 5 km of 25:00 (set by the athlete)'));
	assert.ok(text.includes('Interval 4:54 to 5:03 per km, for reps of 3 to 5 minutes'));
	assert.ok(
		text.includes('Sunday 2026-12-20 to Sunday 2026-12-27 Holiday: no planned sessions unless asked for'),
	);
});

test('limited days, trips and goal priority are spelled out for the coach', () => {
	const text = snapshot({
		...base,
		availability: [{ date: '2026-11-17', minutes: 0 }],
		trips: [{ from_date: '2026-12-01', to_date: '2026-12-12', shift_h: 5, place: 'Dubai' }],
		goals: [
			{
				id: 2,
				sport: 'running',
				event: '10k',
				title: 'City 10 km',
				date: '2027-01-22',
				target_s: null,
				note: '',
				priority: 'B',
			},
		],
	});
	assert.match(text, /Tuesday 2026-11-17: no training possible/);
	assert.match(
		text,
		/Tuesday 2026-12-01 to Saturday 2026-12-12 in Dubai, clocks 5 h ahead, about 5 days to adapt/,
	);
	assert.match(text, /priority B\) on Friday 2027-01-22/);
});
