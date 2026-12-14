import { withWeekday } from './days.ts';

export type Availability = { date: string; minutes: number };

export const AVAILABLE = [
	{ key: 'free', label: 'Free', minutes: null },
	{ key: 'short', label: 'Short', minutes: 45 },
	{ key: 'none', label: 'No training', minutes: 0 },
] as const;

export type AvailableKey = (typeof AVAILABLE)[number]['key'];

export const stateOf = (minutes: number | undefined): AvailableKey => {
	if (minutes === undefined) {
		return 'free';
	}
	return minutes === 0 ? 'none' : 'short';
};

export const nextState = (key: AvailableKey): (typeof AVAILABLE)[number] => {
	const index = AVAILABLE.findIndex((state) => state.key === key);
	return AVAILABLE[(index + 1) % AVAILABLE.length] ?? AVAILABLE[0];
};

export const availabilityLine = (day: Availability): string =>
	`${withWeekday(day.date)}: ${day.minutes === 0 ? 'no training possible' : `at most ${day.minutes} min`}`;
