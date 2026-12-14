import { daysBefore } from '@core/days';
import { PLAN_SPORTS, type PlanSport } from '@core/plan';
import {
	filledMonths,
	filledWeeks,
	monthStart,
	sumTotals,
	volumeBy,
	weeklyVolume,
	type Total,
	type WeekVolume,
} from '@core/volume';
import type { Activity } from '@/data/types';

export type RangeKey = '6w' | '12w' | '1y' | 'all';

export type Range = { key: RangeKey; label: string; days: number | null; bucket: 'week' | 'month' };

const SHORTEST: Range = { key: '6w', label: '6 weeks', days: 42, bucket: 'week' };

export const RANGES: readonly Range[] = [
	SHORTEST,
	{ key: '12w', label: '12 weeks', days: 84, bucket: 'week' },
	{ key: '1y', label: 'Year', days: 364, bucket: 'month' },
	{ key: 'all', label: 'All time', days: null, bucket: 'month' },
];

export const rangeOf = (key: RangeKey): Range => RANGES.find((range) => range.key === key) ?? SHORTEST;

const effortOf = (activity: Activity) => ({
	date: activity.localDate,
	sport: activity.sport,
	seconds: activity.durationS,
	metres: activity.distanceM ?? 0,
	load: activity.load ?? 0,
});

const totalOf = (buckets: readonly WeekVolume[]): Total =>
	sumTotals(buckets.flatMap((bucket) => Object.values(bucket.sports)));

const BUCKETS: Record<
	Range['bucket'],
	(list: readonly Activity[], from: string, to: string) => WeekVolume[]
> = {
	week: (list, from, to) => filledWeeks(weeklyVolume(list.map(effortOf)), from, to),
	month: (list, from, to) => filledMonths(volumeBy(list.map(effortOf), monthStart), from, to),
};

export const volumeView = (activities: readonly Activity[], range: Range, day: string) => {
	const oldest = activities.reduce((date, a) => (a.localDate < date ? a.localDate : date), day);
	const from = range.days ? daysBefore(day, range.days - 1) : oldest;
	const inRange = activities.filter((a) => a.localDate >= from && a.localDate <= day);
	const buckets = BUCKETS[range.bucket](inRange, from, day);
	const before = range.days ? daysBefore(from, range.days) : null;
	return {
		from,
		buckets,
		total: totalOf(buckets),
		prior: before
			? sumTotals(
					activities
						.filter((a) => a.localDate >= before && a.localDate < from)
						.map((a) => ({ sessions: 1, ...effortOf(a) })),
				)
			: null,
		bySport: PLAN_SPORTS.flatMap((sport: PlanSport) => {
			const total = sumTotals(buckets.flatMap((bucket) => bucket.sports[sport] ?? []));
			return total.sessions ? [{ sport, total }] : [];
		}),
	};
};
