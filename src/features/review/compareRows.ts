import { efficiency } from '@core/insight';
import type { Activity } from '@/data/types';
import { duration, km } from '@/ui/format';
import { speedStat } from '@/features/review/stats';

export type CompareRow = { label: string; now: string; before: string };

const NONE = 'No data';

const perBeat = ({ distanceM, durationS, avgHr }: Activity) =>
	distanceM && durationS && avgHr ? `${efficiency(distanceM, durationS, avgHr).toFixed(2)} m` : NONE;

const FACTS: readonly { label: string; show: (activity: Activity) => string }[] = [
	{ label: 'Distance', show: (a) => (a.distanceM ? km(a.distanceM) : NONE) },
	{ label: 'Time', show: (a) => (a.durationS ? duration(a.durationS) : NONE) },
	{ label: 'Average heart rate', show: (a) => (a.avgHr ? `${Math.round(a.avgHr)} bpm` : NONE) },
	{ label: 'Per heartbeat', show: perBeat },
];

const speedRow = (now: Activity, before: Activity): CompareRow[] => {
	const speed = speedStat(now);
	return speed ? [{ label: speed.label, now: speed.value, before: speedStat(before)?.value ?? NONE }] : [];
};

export const compareRows = (now: Activity, before: Activity): CompareRow[] => {
	const [distance, time, ...rest] = FACTS.map(({ label, show }) => ({
		label,
		now: show(now),
		before: show(before),
	}));
	return [distance, time, ...speedRow(now, before), ...rest].filter((row) => row !== undefined);
};
