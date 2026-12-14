import { daysBefore, weekStart } from './days.ts';
import { sportFamily, type PlanSport } from './plan.ts';

export type Effort = { date: string; sport: string; seconds: number; metres: number; load: number };

export type Total = { sessions: number; seconds: number; metres: number; load: number };

export type WeekVolume = { week: string; sports: Partial<Record<PlanSport, Total>> };

const EMPTY: Total = { sessions: 0, seconds: 0, metres: 0, load: 0 };

const plus = (a: Total, b: Total): Total => ({
	sessions: a.sessions + b.sessions,
	seconds: a.seconds + b.seconds,
	metres: a.metres + b.metres,
	load: a.load + b.load,
});

export const sumTotals = (totals: readonly Total[]): Total => totals.reduce(plus, EMPTY);

export const volumeBy = (efforts: readonly Effort[], bucketOf: (date: string) => string): WeekVolume[] => {
	const weeks = new Map<string, WeekVolume['sports']>();
	for (const effort of efforts) {
		const week = bucketOf(effort.date);
		const sport = sportFamily(effort.sport);
		const sports = weeks.get(week) ?? {};
		weeks.set(week, {
			...sports,
			[sport]: plus(sports[sport] ?? EMPTY, {
				sessions: 1,
				seconds: effort.seconds,
				metres: effort.metres,
				load: effort.load,
			}),
		});
	}
	return [...weeks.entries()]
		.sort(([a], [b]) => a.localeCompare(b))
		.map(([week, sports]) => ({ week, sports }));
};

export const weeklyVolume = (efforts: readonly Effort[]): WeekVolume[] => volumeBy(efforts, weekStart);

export const monthStart = (date: string): string => `${date.slice(0, 7)}-01`;

const starts = (from: string, to: string, next: (start: string) => string): string[] =>
	from > to ? [] : [from, ...starts(next(from), to, next)];

const nextMonth = (start: string): string => monthStart(daysBefore(start, -31));

const filled = (volumes: readonly WeekVolume[], buckets: readonly string[]): WeekVolume[] => {
	const known = new Map(volumes.map((volume) => [volume.week, volume]));
	return buckets.map((week) => known.get(week) ?? { week, sports: {} });
};

export const filledWeeks = (weeks: readonly WeekVolume[], from: string, to: string): WeekVolume[] =>
	filled(
		weeks,
		starts(weekStart(from), to, (start) => daysBefore(start, -7)),
	);

export const filledMonths = (months: readonly WeekVolume[], from: string, to: string): WeekVolume[] =>
	filled(months, starts(monthStart(from), to, nextMonth));
