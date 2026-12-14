import { daysBefore } from '@core/days';
import { currentFive } from '@core/paces';
import { sportFamily } from '@core/plan';
import { plausibleSplit } from '@core/records';
import { keys } from '@/data/keys';
import type { ActivityDetail } from '@/data/types';
import { combine } from '@/features/session/combine';
import { today } from '@/features/session/today';
import { useDataQuery } from '@/features/session/useDataQuery';

const RECENT_DAYS = 84;

const SPLITS: readonly { metres: number; pick: (a: ActivityDetail) => number | null }[] = [
	{ metres: 5000, pick: (a) => a.best5kS },
	{ metres: 10000, pick: (a) => a.best10kS },
	{ metres: 21097.5, pick: (a) => a.bestHalfS },
	{ metres: 42195, pick: (a) => a.bestMarathonS },
];

const effortsOf = (activities: readonly ActivityDetail[]) =>
	activities
		.filter((activity) => sportFamily(activity.sport) === 'running')
		.flatMap((activity) =>
			SPLITS.flatMap(({ metres, pick }) => {
				const seconds = plausibleSplit(metres, pick(activity));
				return seconds === null ? [] : [{ metres, seconds }];
			}),
		);

export const usePaces = () => {
	const since = daysBefore(today(), RECENT_DAYS);
	return combine(
		[
			useDataQuery(keys.settings, (data) => data.settings.get()),
			useDataQuery(keys.details(since), (data) => data.activities.details(since)),
		],
		(settings, recent) => ({
			five: currentFive(settings.race5kS, effortsOf(recent)),
			typed: settings.race5kS !== null,
		}),
	);
};
