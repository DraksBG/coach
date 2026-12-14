import type { CalendarEvent } from './ics.ts';
import type { Intensity, PlanSport } from './plan.ts';

export type RunnaSession = {
	date: string;
	sport: PlanSport;
	title: string;
	details: string;
	duration_min: number;
	intensity: Intensity;
	source: 'runna';
};

const HARD = /interval|tempo|threshold|race|hill|repeat|speed|fartlek|time trial/i;
const LONG = /long/i;
const GYM = /strength|pilates|mobility|yoga/i;
const EASY_MIN_PER_KM = 6;
const DEFAULT_MIN = 45;
const TITLE_MAX = 80;
const DETAILS_MAX = 2000;

const minutesIn = (text: string): number | null => {
	const hours = /(\d+)\s*h(?:r|rs|ours?)?\b/i.exec(text);
	const minutes = /(\d+)\s*m(?:in|ins|inutes?)?\b/i.exec(text);
	const total = Number(hours?.[1] ?? 0) * 60 + Number(minutes?.[1] ?? 0);
	return total > 0 ? total : null;
};

const kilometresIn = (text: string): number | null => {
	const distance = /(\d+(?:\.\d+)?)\s*km\b/i.exec(text);
	return distance ? Number(distance[1]) : null;
};

const durationOf = (event: CalendarEvent): number => {
	const kilometres = kilometresIn(event.summary) ?? kilometresIn(event.description);
	const minutes =
		minutesIn(event.summary) ?? (kilometres ? kilometres * EASY_MIN_PER_KM : minutesIn(event.description));
	return Math.min(600, Math.max(5, Math.round(minutes ?? DEFAULT_MIN)));
};

const intensityOf = (summary: string): Intensity => {
	if (HARD.test(summary)) {
		return 'hard';
	}
	return LONG.test(summary) ? 'moderate' : 'easy';
};

export const runnaSessions = (events: readonly CalendarEvent[], from: string, to: string): RunnaSession[] =>
	events
		.filter((event) => event.date >= from && event.date <= to)
		.map((event) => ({
			date: event.date,
			sport: GYM.test(event.summary) ? 'strength' : 'running',
			title: event.summary.slice(0, TITLE_MAX),
			details: event.description.slice(0, DETAILS_MAX),
			duration_min: durationOf(event),
			intensity: GYM.test(event.summary) ? 'moderate' : intensityOf(event.summary),
			source: 'runna',
		}));
