import { sportFamily, type PlanSport } from '@core/plan';
import { fastest, longest, plausibleSplit, type RecordMark } from '@core/records';
import type { ActivityDetail } from '@/data/types';
import { duration, km } from '@/ui/format';

type Rule = {
	label: string;
	sport: PlanSport;
	pick: (activity: ActivityDetail) => number | null;
	best: typeof fastest;
	show: (value: number) => string;
};

const believable = (a: ActivityDetail): number | null =>
	a.distanceM && plausibleSplit(a.distanceM, a.durationS) !== null ? a.distanceM : null;

const RULES: readonly Rule[] = [
	{
		label: 'Fastest 1 km',
		sport: 'running',
		pick: (a) => plausibleSplit(1000, a.best1kS),
		best: fastest,
		show: duration,
	},
	{
		label: 'Fastest 5 km',
		sport: 'running',
		pick: (a) => plausibleSplit(5000, a.best5kS),
		best: fastest,
		show: duration,
	},
	{
		label: 'Fastest 10 km',
		sport: 'running',
		pick: (a) => plausibleSplit(10000, a.best10kS),
		best: fastest,
		show: duration,
	},
	{
		label: 'Fastest half marathon',
		sport: 'running',
		pick: (a) => plausibleSplit(21097.5, a.bestHalfS),
		best: fastest,
		show: duration,
	},
	{
		label: 'Fastest marathon',
		sport: 'running',
		pick: (a) => plausibleSplit(42195, a.bestMarathonS),
		best: fastest,
		show: duration,
	},
	{ label: 'Longest run', sport: 'running', pick: (a) => believable(a), best: longest, show: km },
	{ label: 'Longest ride', sport: 'cycling', pick: (a) => a.distanceM, best: longest, show: km },
	{ label: 'Longest swim', sport: 'swimming', pick: (a) => a.distanceM, best: longest, show: km },
	{
		label: 'Longest strength session',
		sport: 'strength',
		pick: (a) => a.durationS,
		best: longest,
		show: duration,
	},
];

export type RecordRow = { label: string; value: string; date: string; id: number | null };

export const recordRows = (activities: readonly ActivityDetail[]): RecordRow[] =>
	RULES.flatMap((rule) => {
		const mine = activities.filter((activity) => sportFamily(activity.sport) === rule.sport);
		const mark: RecordMark | null = rule.best(mine.map((a) => ({ date: a.localDate, value: rule.pick(a) })));
		if (!mark) {
			return [];
		}
		const holder = mine.find((a) => a.localDate === mark.date && rule.pick(a) === mark.value);
		return [{ label: rule.label, value: rule.show(mark.value), date: mark.date, id: holder?.id ?? null }];
	});
