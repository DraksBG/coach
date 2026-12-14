import type { Athlete } from '../coach/memoryStore.ts';
import { daysBefore, weekStart } from '../days.ts';

export const TODAY = '2026-11-12';

const WEEKS = 17;

type Template = {
	day: number;
	sport: string;
	name: string;
	km: number | null;
	seconds: number;
	hr: number | null;
	load: number;
};

const WEEK: readonly Template[] = [
	{ day: 1, sport: 'running', name: 'Intervals', km: 10, seconds: 3000, hr: 158, load: 150 },
	{ day: 2, sport: 'strength_training', name: 'Strength', km: null, seconds: 2700, hr: null, load: 40 },
	{ day: 3, sport: 'running', name: 'Easy run', km: 8, seconds: 2880, hr: 135, load: 70 },
	{ day: 5, sport: 'cycling', name: 'Road ride', km: 50, seconds: 7200, hr: 130, load: 120 },
	{ day: 6, sport: 'running', name: 'Long run', km: 20, seconds: 7200, hr: 145, load: 180 },
];

const sessionOf = (week: number, template: Template, index: number) => {
	const hr = template.hr === null ? null : template.hr + (week % 4);
	const distance = template.km === null ? null : template.km * 1000;
	return {
		id: 1000 + week * 10 + index,
		local_date: daysBefore(weekStart(TODAY), 7 * (WEEKS - 1 - week) - template.day),
		sport: template.sport,
		name: template.name,
		duration_s: template.seconds,
		distance_m: distance,
		avg_hr: hr,
		load: template.load,
		raw: {
			activityName: template.name,
			distance,
			duration: template.seconds,
			averageHR: hr,
			hrTimeInZone_2: template.name === 'Intervals' ? 900 : template.seconds - 300,
			hrTimeInZone_4: template.name === 'Intervals' ? 1440 : 0,
			activityTrainingLoad: template.load,
		},
	};
};

const nightOf = (ago: number) =>
	ago === 0
		? { date: TODAY, resting_hr: 52, hrv_ms: 48, sleep_s: 19800, sleep_score: 52 }
		: { date: daysBefore(TODAY, ago), resting_hr: 44, hrv_ms: 80, sleep_s: 27000, sleep_score: 85 };

const planned = { source: 'coach' as const, change_note: '' };

export const ATHLETE: Athlete = {
	sessions: Array.from({ length: WEEKS }, (_, week) =>
		WEEK.map((template, index) => sessionOf(week, template, index)),
	)
		.flat()
		.filter((session) => session.local_date <= TODAY),
	nights: Array.from({ length: 30 }, (_, index) => nightOf(29 - index)),
	thresholds: { maxHr: 184, thresholdHr: 165 },
	notes: [],
	plan: [
		{
			...planned,
			id: 1,
			date: '2026-11-13',
			sport: 'running',
			title: 'Threshold intervals',
			details: '15 min easy, 5 x 6 min at threshold pace with 2 min jog, 10 min easy',
			duration_min: 60,
			intensity: 'hard',
		},
		{
			...planned,
			id: 2,
			date: '2026-11-14',
			sport: 'cycling',
			title: 'Easy ride',
			details: 'Zone 2',
			duration_min: 90,
			intensity: 'easy',
		},
		{
			...planned,
			id: 3,
			date: '2026-11-15',
			sport: 'running',
			title: 'Long run',
			details: 'As Runna shows it',
			duration_min: 120,
			intensity: 'moderate',
			source: 'runna',
		},
	],
	proposals: [],
	goals: [
		{
			id: 1,
			sport: 'running',
			event: 'half',
			title: 'Plovdiv Half Marathon',
			date: '2027-04-18',
			target_s: 6000,
			note: '',
		},
	],
	feelings: [{ activity_id: 1160, feel: 2, note: 'legs felt heavy on the last two reps' }],
	preferences: { days_per_week: 5, long_day: 7, strength_per_week: 1, race_5k_s: 1380 },
	timeOff: [{ from_date: '2026-11-21', to_date: '2026-11-25', kind: 'holiday', note: '' }],
	availability: [{ date: '2026-11-17', minutes: 0 }],
	lifts: [
		{ date: '2026-11-11', exercise: 'Squat', reps: 8, weight_kg: 60 },
		{ date: '2026-11-11', exercise: 'Squat', reps: 8, weight_kg: 62.5 },
	],
};
