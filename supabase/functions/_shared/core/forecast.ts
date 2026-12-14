import { daysBefore } from './days.ts';
import { dailyStress, trainingLoad, type DayLoad, type DayStress } from './load.ts';
import type { Intensity } from './plan.ts';

type PlannedLoad = { date: string; durationMin: number; intensity: Intensity };

type Done = { durationS: number; load: number | null };

const FACTOR: Record<Intensity, number> = { easy: 0.8, moderate: 1, hard: 1.3 };
const MIN_SESSIONS = 5;

export const loadPerMinute = (sessions: readonly Done[]): number | null => {
	const rates = sessions
		.flatMap((session) =>
			session.load && session.durationS >= 600 ? [session.load / (session.durationS / 60)] : [],
		)
		.sort((a, b) => a - b);
	const middle = rates[Math.floor(rates.length / 2)];
	return rates.length >= MIN_SESSIONS && middle !== undefined ? middle : null;
};

export const forecastLoad = (
	history: readonly DayStress[],
	planned: readonly PlannedLoad[],
	perMinute: number,
	today: string,
	until: string,
): { now: DayLoad; then: DayLoad; until: string } | null => {
	const first = history[0]?.date;
	const ahead = planned.filter((session) => session.date > today && session.date <= until);
	const last = ahead
		.map((session) => session.date)
		.sort()
		.at(-1);
	if (!first || !last) {
		return null;
	}
	const future = ahead.map((session) => ({
		date: session.date,
		stress: session.durationMin * perMinute * FACTOR[session.intensity],
	}));
	const days = trainingLoad(
		dailyStress([...history.filter((day) => day.date <= today), ...future], first, daysBefore(last, -1)),
	);
	const now = days.find((day) => day.date === daysBefore(today, -1));
	const then = days.at(-1);
	return now && then ? { now, then, until: last } : null;
};
