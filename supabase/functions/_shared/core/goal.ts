import { daysBetween } from './days.ts';
import type { PlanSport } from './plan.ts';

export type GoalEvent = { key: string; sport: PlanSport; label: string; metres: number | null };

export const EVENTS: readonly GoalEvent[] = [
	{ key: '5k', sport: 'running', label: '5 km', metres: 5000 },
	{ key: '10k', sport: 'running', label: '10 km', metres: 10000 },
	{ key: 'half', sport: 'running', label: 'Half marathon', metres: 21097.5 },
	{ key: 'marathon', sport: 'running', label: 'Marathon', metres: 42195 },
	{ key: 'ultra', sport: 'running', label: 'Ultra', metres: null },
	{ key: 'trail', sport: 'running', label: 'Trail race', metres: null },
	{ key: 'return', sport: 'running', label: 'Return after a break', metres: null },
	{ key: 'recovery', sport: 'running', label: 'Recover after a race', metres: null },
	{ key: 'maintain', sport: 'running', label: 'Maintain fitness', metres: null },
	{ key: 'ride-100', sport: 'cycling', label: '100 km ride', metres: 100000 },
	{ key: 'gran-fondo', sport: 'cycling', label: 'Gran fondo', metres: null },
	{ key: 'time-trial', sport: 'cycling', label: 'Time trial', metres: null },
	{ key: 'swim-1500', sport: 'swimming', label: '1500 m swim', metres: 1500 },
	{ key: 'open-water', sport: 'swimming', label: 'Open-water swim', metres: null },
	{ key: 'lift', sport: 'strength', label: 'Lift target', metres: null },
	{ key: 'hyrox', sport: 'strength', label: 'Hyrox', metres: null },
	{ key: 'sprint-tri', sport: 'other', label: 'Sprint triathlon', metres: null },
	{ key: 'olympic-tri', sport: 'other', label: 'Olympic triathlon', metres: null },
	{ key: 'half-ironman', sport: 'other', label: 'Half Ironman', metres: null },
	{ key: 'ironman', sport: 'other', label: 'Ironman', metres: null },
	{ key: 'fitness', sport: 'other', label: 'General fitness', metres: null },
	{ key: 'custom', sport: 'other', label: 'Something else', metres: null },
];

const NOT_RACES: readonly string[] = ['return', 'recovery', 'maintain', 'lift', 'fitness', 'custom'];

export const isRace = (key: string): boolean => eventOf(key) !== null && !NOT_RACES.includes(key);

export const eventsFor = (sport: PlanSport): GoalEvent[] => EVENTS.filter((event) => event.sport === sport);

export const eventOf = (key: string): GoalEvent | null => EVENTS.find((event) => event.key === key) ?? null;

export const parseClock = (text: string): number | null => {
	const parts = text.trim().split(':');
	if (parts.length < 2 || parts.length > 3 || !parts.every((part) => /^\d{1,2}$/.test(part))) {
		return null;
	}
	const [seconds = 0, minutes = 0, hours = 0] = parts.map(Number).reverse();
	return seconds > 59 || minutes > 59 ? null : hours * 3600 + minutes * 60 + seconds;
};

export const weeksUntil = (today: string, date: string): number =>
	Math.max(0, Math.ceil(daysBetween(today, date) / 7));

const FORMS: readonly { pattern: RegExp; order: readonly [number, number, number] }[] = [
	{ pattern: /^(\d{4})-(\d{1,2})-(\d{1,2})$/, order: [1, 2, 3] },
	{ pattern: /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/, order: [3, 2, 1] },
];

const pad = (part: string | undefined): string => (part ?? '').padStart(2, '0');

export const parseDay = (text: string): string | null => {
	for (const { pattern, order } of FORMS) {
		const match = pattern.exec(text.trim());
		if (match) {
			const date = `${match[order[0]]}-${pad(match[order[1]])}-${pad(match[order[2]])}`;
			const real = new Date(`${date}T00:00:00Z`);
			return !Number.isNaN(real.getTime()) && real.toISOString().slice(0, 10) === date ? date : null;
		}
	}
	return null;
};
