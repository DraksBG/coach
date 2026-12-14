import { daysBefore } from '@core/days';
import type { CoachMessage, Goal, HealthDetail, Planned, StrengthSet } from '@/data/types';

const NIGHTS = 420;
const LOW_NIGHTS = 3;
const PAST_PLAN = [3, 5, 8, 10, 12, 15] as const;

export const demoNights = (today: string): HealthDetail[] =>
	Array.from({ length: NIGHTS }, (_, i) => ({
		date: daysBefore(today, NIGHTS - 1 - i),
		restingHr: i === NIGHTS - 1 ? 51 : 44 + ((i * 7) % 3),
		hrvMs: i >= NIGHTS - LOW_NIGHTS ? 52 : 72 + ((i * 11) % 17),
		sleepS: 6.4 * 3600 + ((i * 1700) % 6600),
		sleepScore: 74 + ((i * 3) % 18),
		stressAvg: 22 + ((i * 5) % 14),
		batteryHigh: 78 + ((i * 3) % 18),
		batteryLow: 18 + ((i * 7) % 20),
		batteryCharged: 52 + ((i * 5) % 20),
		batteryDrained: 50 + ((i * 3) % 22),
		respiration: 13,
		spo2: 95,
		steps: 7800 + ((i * 913) % 5200),
		deepS: 4800 + ((i * 300) % 1500),
		lightS: 14400 + ((i * 700) % 3000),
		remS: 4500 + ((i * 500) % 1800),
		awakeS: 420 + ((i * 60) % 600),
		needMin: 450,
		nextNeedMin: 440,
		bedMin: 23 * 60 + 5 + ((i * 13) % 40),
		wakeMin: 6 * 60 + 50 + ((i * 7) % 25),
		sleepRespiration: 12,
		sleepStress: 20,
	}));

export const demoPlan = (today: string): Planned[] => [
	...PAST_PLAN.map((days, index): Planned => ({
		id: 20 + index,
		date: daysBefore(today, days),
		sport: index % 3 === 2 ? 'strength' : 'running',
		title: index % 3 === 2 ? 'Strength' : 'Easy run',
		details: '',
		durationMin: 45,
		intensity: 'easy',
		source: 'coach',
	})),
	{
		id: 1,
		date: today,
		sport: 'running',
		title: 'Threshold intervals',
		details: 'Warm-up 12 min easy\n5 x 6 min at 4:30 /km, 2 min jog between\nCool-down 10 min',
		durationMin: 60,
		intensity: 'hard',
		source: 'coach',
	},
	{
		id: 2,
		date: daysBefore(today, -1),
		sport: 'strength',
		title: 'Strength',
		details: 'Squat 3 sets of 8\nDeadlift 3 sets of 5\nCore 10 min',
		durationMin: 45,
		intensity: 'moderate',
		source: 'coach',
	},
	{
		id: 3,
		date: daysBefore(today, -2),
		sport: 'swimming',
		title: 'Easy swim',
		details: 'Warm-up 5 min\n4 x 200 m easy, 30 sec rest between\nCool-down 5 min',
		durationMin: 35,
		intensity: 'easy',
		source: 'coach',
	},
	{
		id: 4,
		date: daysBefore(today, -4),
		sport: 'running',
		title: 'Long run',
		details: 'As Runna shows it',
		durationMin: 120,
		intensity: 'moderate',
		source: 'runna',
	},
];

export const demoGoals = (today: string): Goal[] => [
	{
		id: 1,
		sport: 'running',
		event: 'half',
		title: 'Plovdiv Half Marathon',
		date: daysBefore(today, -154),
		distanceM: 21097.5,
		targetS: 6000,
		note: 'Flat course, usually windy by the river',
		done: false,
		priority: 'A',
	},
	{
		id: 2,
		sport: 'running',
		event: '10k',
		title: 'City 10 km',
		date: daysBefore(today, -70),
		distanceM: 10000,
		targetS: null,
		note: '',
		done: false,
		priority: 'B',
	},
];

export const demoSets = (today: string): StrengthSet[] => [
	{ id: 1, date: daysBefore(today, 7), exercise: 'Squat', reps: 8, weightKg: 60 },
	{ id: 2, date: daysBefore(today, 7), exercise: 'Squat', reps: 8, weightKg: 62.5 },
	{ id: 3, date: daysBefore(today, 7), exercise: 'Pull-up', reps: 10, weightKg: 0 },
	{ id: 4, date: daysBefore(today, 14), exercise: 'Squat', reps: 8, weightKg: 57.5 },
	{ id: 5, date: daysBefore(today, 21), exercise: 'Squat', reps: 8, weightKg: 55 },
	{ id: 6, date: daysBefore(today, 7), exercise: 'Deadlift', reps: 5, weightKg: 90 },
	{ id: 8, date: daysBefore(today, 2), exercise: 'Plank', reps: 1, weightKg: 0 },
	{ id: 9, date: daysBefore(today, 2), exercise: 'Lunge', reps: 10, weightKg: 20 },
	{ id: 7, date: daysBefore(today, 21), exercise: 'Deadlift', reps: 5, weightKg: 85 },
];

export const demoMessages = (): CoachMessage[] => [
	{
		id: 1,
		role: 'assistant',
		createdAt: new Date().toISOString(),
		content:
			'Good morning. You slept 7.6 hours and your HRV is in its normal range, so you are ready for the threshold intervals today.\n\nKeep the warm-up easy and stop the session if the pace feels harder than usual by the third rep.',
	},
];
