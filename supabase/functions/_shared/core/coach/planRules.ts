import { daysBefore } from '../days.ts';
import { INTENSITIES, PLAN_SOURCES, PLAN_SPORTS } from '../plan.ts';
import { choiceArg, dateArg, textArg } from './args.ts';
import type { Planned, SessionFields } from './store.ts';

const MAX_AHEAD_DAYS = 365;
const MAX_PER_DAY = 3;
const MAX_DAY_MINUTES = 240;

const planDate = (value: unknown, today: string): string => {
	const date = dateArg(value, 'date');
	if (date < today) {
		throw new Error('Past days cannot be planned or changed');
	}
	if (date > daysBefore(today, -MAX_AHEAD_DAYS)) {
		throw new Error('Plan at most a year ahead');
	}
	return date;
};

const minutes = (value: unknown): number => {
	if (typeof value !== 'number' || value < 5 || value > 600) {
		throw new Error('duration_min must be a number between 5 and 600');
	}
	return Math.round(value);
};

const required = (value: unknown, name: string, max: number): string => {
	const text = textArg(value, max);
	if (!text) {
		throw new Error(`${name} is required`);
	}
	return text;
};

const READERS: { [K in keyof SessionFields]: (value: unknown, today: string) => SessionFields[K] } = {
	date: planDate,
	sport: (value) => choiceArg(value, 'sport', PLAN_SPORTS),
	title: (value) => required(value, 'title', 80),
	details: (value) => textArg(value, 1000),
	duration_min: minutes,
	intensity: (value) => choiceArg(value, 'intensity', INTENSITIES),
	source: (value) => choiceArg(value, 'source', PLAN_SOURCES),
};

export const reasonOf = (input: Record<string, unknown>): string => required(input.reason, 'reason', 300);

export const patchOf = (input: Record<string, unknown>, today: string): Partial<SessionFields> => {
	const given = Object.entries(READERS).filter(([key]) => input[key] != null);
	if (!given.length) {
		throw new Error('Give at least one field to change');
	}
	return Object.fromEntries(
		given.map(([key, read]) => [key, read(input[key], today)]),
	) as Partial<SessionFields>;
};

export const draftOf = (input: Record<string, unknown>, today: string): SessionFields => ({
	date: READERS.date(input.date, today),
	sport: READERS.sport(input.sport, today),
	title: READERS.title(input.title, today),
	details: READERS.details(input.details, today),
	duration_min: READERS.duration_min(input.duration_min, today),
	intensity: READERS.intensity(input.intensity, today),
	source: choiceArg(input.source, 'source', PLAN_SOURCES, 'coach'),
});

export const futureDay = (date: string, today: string): string => READERS.date(date, today);

export const planCheck = (session: SessionFields, nearby: readonly Planned[]): string[] => {
	const sameDay = nearby.filter((other) => other.date === session.date);
	if (sameDay.length >= MAX_PER_DAY) {
		throw new Error('That day already has three sessions');
	}
	const dayMinutes = sameDay.reduce((sum, other) => sum + other.duration_min, session.duration_min);
	const hardNextDoor = nearby.some((other) => other.date !== session.date && other.intensity === 'hard');
	return [
		session.intensity === 'hard' && hardNextDoor
			? 'Another hard session is planned the day before or after'
			: null,
		dayMinutes > MAX_DAY_MINUTES ? 'More than four hours are planned for that day' : null,
	].filter((warning) => warning !== null);
};
