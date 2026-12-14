import { efficiency } from '@core/insight';
import { sportFamily } from '@core/plan';
import type { Activity } from '@/data/types';
import type { TrendPoint } from '@/features/analysis/TrendCard';

const MIN_METRES = 3000;
const MIN_HEART_RATE = 90;
const FASTEST_S_PER_KM = 170;
const SLOWEST_S_PER_KM = 720;

const believable = (metres: number, seconds: number, heartRate: number): boolean => {
	const perKm = seconds / (metres / 1000);
	return (
		metres >= MIN_METRES &&
		heartRate >= MIN_HEART_RATE &&
		perKm >= FASTEST_S_PER_KM &&
		perKm <= SLOWEST_S_PER_KM
	);
};

type Run = Activity & { gapSpeed?: number | null };

export const efficiencyPoints = (activities: readonly Run[]): TrendPoint[] =>
	[...activities]
		.sort((a, b) => a.startedAt.localeCompare(b.startedAt))
		.flatMap((activity) => {
			const { distanceM, durationS, avgHr, gapSpeed } = activity;
			const counts =
				sportFamily(activity.sport) === 'running' &&
				distanceM !== null &&
				avgHr !== null &&
				believable(distanceM, durationS, avgHr);
			return counts
				? [
						{
							date: activity.localDate,
							value: efficiency(gapSpeed ? gapSpeed * durationS : distanceM, durationS, avgHr),
						},
					]
				: [];
		});
