import { daysBefore, daysBetween } from './days.ts';

export type DayStress = { date: string; stress: number };

export type DayLoad = { date: string; fitness: number; fatigue: number; form: number };

export const LOAD_WARMUP_DAYS = 400;

const FITNESS_DAYS = 42;
const FATIGUE_DAYS = 7;

const decay = (previous: number, stress: number, days: number): number =>
	previous + (stress - previous) / days;

export const trainingLoad = (days: readonly DayStress[]): DayLoad[] => {
	const result: DayLoad[] = [];
	let fitness = 0;
	let fatigue = 0;
	for (const { date, stress } of days) {
		const form = fitness - fatigue;
		fitness = decay(fitness, stress, FITNESS_DAYS);
		fatigue = decay(fatigue, stress, FATIGUE_DAYS);
		result.push({ date, fitness, fatigue, form });
	}
	return result;
};

export const dailyStress = (workouts: readonly DayStress[], from: string, to: string): DayStress[] => {
	const totals = new Map<string, number>();
	for (const { date, stress } of workouts) {
		totals.set(date, (totals.get(date) ?? 0) + stress);
	}
	const count = daysBetween(from, to) + 1;
	return Array.from({ length: count }, (_, i) => {
		const date = daysBefore(to, count - 1 - i);
		return { date, stress: totals.get(date) ?? 0 };
	});
};
