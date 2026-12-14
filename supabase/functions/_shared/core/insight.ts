import { daysBefore, weekStart } from './days.ts';

export type Adherence = { week: string; planned: number; done: number };

export const adherence = (
	planned: readonly { date: string; done: boolean }[],
	from: string,
	to: string,
): Adherence[] => {
	const weeks: Adherence[] = [];
	for (let week = weekStart(from); week <= to; week = daysBefore(week, -7)) {
		const inWeek = planned.filter((row) => weekStart(row.date) === week && row.date <= to);
		weeks.push({ week, planned: inWeek.length, done: inWeek.filter((row) => row.done).length });
	}
	return weeks;
};

export const efficiency = (metres: number, seconds: number, heartRate: number): number =>
	Math.round((metres / (seconds / 60) / heartRate) * 100) / 100;

export type Band = { low: number; high: number };

const MIN_READINGS = 7;

export const normalBand = (values: readonly number[]): Band | null => {
	if (values.length < MIN_READINGS) {
		return null;
	}
	const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
	const spread = Math.sqrt(values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length);
	return { low: Math.round(mean - spread), high: Math.round(mean + spread) };
};

export const daysBelow = (values: readonly number[], band: Band): number => {
	const streak = [...values].reverse().findIndex((value) => value >= band.low);
	return streak === -1 ? values.length : streak;
};

const ALERT_NIGHTS = 3;
const BASELINE_NIGHTS = 28;

export type HrvAlert = { band: Band; days: number; latest: number };

export const hrvAlert = (
	readings: readonly { date: string; value: number }[],
	today: string,
): HrvAlert | null => {
	const latest = readings.at(-1);
	if (!latest || latest.date < daysBefore(today, 1)) {
		return null;
	}
	const values = readings.map((reading) => reading.value);
	const band = normalBand(values.slice(-(BASELINE_NIGHTS + ALERT_NIGHTS), -ALERT_NIGHTS));
	if (!band) {
		return null;
	}
	const days = daysBelow(values, band);
	return days >= ALERT_NIGHTS ? { band, days, latest: latest.value } : null;
};

export const skippedKinds = <S extends string>(
	planned: readonly { sport: S; done: boolean }[],
): { sport: S; missed: number }[] =>
	[...new Set(planned.map((row) => row.sport))]
		.map((sport) => ({ sport, missed: planned.filter((row) => row.sport === sport && !row.done).length }))
		.filter((row) => row.missed > 0)
		.sort((a, b) => b.missed - a.missed);

export const oneRepMax = (weightKg: number, reps: number): number =>
	reps <= 1 ? weightKg : Math.round(weightKg * (1 + reps / 30) * 10) / 10;
