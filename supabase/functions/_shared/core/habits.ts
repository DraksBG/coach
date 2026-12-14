import { daysBefore } from './days.ts';

export const HABITS = [
	{ key: 'alcohol', label: 'Alcohol' },
	{ key: 'late-meal', label: 'Late meal' },
	{ key: 'late-caffeine', label: 'Caffeine after 15:00' },
	{ key: 'late-screen', label: 'Screen in bed' },
	{ key: 'stress', label: 'Stressful day' },
	{ key: 'travel', label: 'Travel' },
	{ key: 'stretching', label: 'Stretching' },
	{ key: 'sauna', label: 'Sauna' },
] as const;

export type HabitKey = (typeof HABITS)[number]['key'];

export type HabitEntry = { date: string; habit: string };

type Morning = { date: string; hrvMs: number | null; sleepScore: number | null };

export type HabitEffect = { habit: string; days: number; hrv: number | null; sleep: number | null };

const MIN_DAYS = 3;

const mean = (values: readonly number[]): number | null =>
	values.length >= MIN_DAYS ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

const gap = (withIt: readonly (number | null)[], without: readonly (number | null)[]): number | null => {
	const a = mean(withIt.filter((value) => value !== null));
	const b = mean(without.filter((value) => value !== null));
	return a === null || b === null ? null : Math.round(a - b);
};

export const habitEffects = (entries: readonly HabitEntry[], mornings: readonly Morning[]): HabitEffect[] =>
	[...new Set(entries.map((entry) => entry.habit))]
		.map((habit) => {
			const after = new Set(
				entries.filter((entry) => entry.habit === habit).map((entry) => daysBefore(entry.date, -1)),
			);
			const withIt = mornings.filter((morning) => after.has(morning.date));
			const without = mornings.filter((morning) => !after.has(morning.date));
			return {
				habit,
				days: withIt.length,
				hrv: gap(
					withIt.map((m) => m.hrvMs),
					without.map((m) => m.hrvMs),
				),
				sleep: gap(
					withIt.map((m) => m.sleepScore),
					without.map((m) => m.sleepScore),
				),
			};
		})
		.filter((effect) => effect.hrv !== null || effect.sleep !== null);
