import { sportFamily, type PlanSport } from '@core/plan';
import type { Activity, ActivityDetail } from '@/data/types';
import { duration, km, pace } from '@/ui/format';

export type Stat = { value: string; label: string };

type Maker<A = ActivityDetail> = (activity: A) => Stat | null;

type Speed = Maker<Activity>;

const perKm: Speed = (a) =>
	a.distanceM ? { value: pace(a.durationS / (a.distanceM / 1000)), label: 'Average pace' } : null;

const perHour: Speed = (a) =>
	a.distanceM
		? { value: `${(a.distanceM / 1000 / (a.durationS / 3600)).toFixed(1)} km/h`, label: 'Average speed' }
		: null;

const per100m: Speed = (a) =>
	a.distanceM
		? { value: `${duration(a.durationS / (a.distanceM / 100))} /100 m`, label: 'Average pace' }
		: null;

const SPEED: Record<PlanSport, Speed> = {
	running: perKm,
	cycling: perHour,
	swimming: per100m,
	strength: () => null,
	other: () => null,
};

export const speedStat: Speed = (activity) => SPEED[sportFamily(activity.sport)](activity);

const whole = (value: number | null, unit: string, label: string): Stat | null =>
	value === null ? null : { value: `${Math.round(value)}${unit}`, label };

const MAKERS: readonly Maker[] = [
	(a) => (a.distanceM ? { value: km(a.distanceM), label: 'Distance' } : null),
	(a) => ({ value: duration(a.durationS), label: 'Time' }),
	(a) => whole(a.load, '', 'Load'),
	speedStat,
	(a) => whole(a.avgHr, ' bpm', 'Average heart rate'),
	(a) => whole(a.maxHr, ' bpm', 'Highest heart rate'),
	(a) => whole(a.elevationM, ' m', 'Climbing'),
	(a) => whole(a.cadence, ' spm', 'Cadence'),
	(a) => whole(a.avgPower, ' W', 'Average power'),
	(a) => whole(a.calories, ' kcal', 'Energy'),
];

const RUN_FORM: readonly Maker[] = [
	(a) =>
		a.gapSpeed && sportFamily(a.sport) === 'running'
			? { value: pace(1000 / a.gapSpeed), label: 'Grade-adjusted pace' }
			: null,
	(a) => whole(a.normPower, ' W', 'Normalised power'),
	(a) => (a.strideCm ? { value: `${(a.strideCm / 100).toFixed(2)} m`, label: 'Stride length' } : null),
	(a) => whole(a.groundContactMs, ' ms', 'Ground contact'),
	(a) => (a.verticalRatio ? { value: `${a.verticalRatio.toFixed(1)}%`, label: 'Vertical ratio' } : null),
	(a) =>
		a.balanceLeft
			? {
					value: `${a.balanceLeft.toFixed(1)} / ${(100 - a.balanceLeft).toFixed(1)}`,
					label: 'Left / right %',
				}
			: null,
	(a) =>
		a.batteryChange === null
			? null
			: {
					value: `${a.batteryChange > 0 ? '+' : '−'}${Math.abs(Math.round(a.batteryChange))}`,
					label: 'Body Battery',
				},
];

export const reviewStats = (activity: ActivityDetail): Stat[] =>
	[...MAKERS, ...RUN_FORM].flatMap((make) => make(activity) ?? []);
