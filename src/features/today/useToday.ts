import { daysBefore } from '@core/days';
import { dailyStress, trainingLoad } from '@core/load';
import { readiness } from '@core/readiness';
import { keys } from '@/data/keys';
import { combine } from '@/features/session/combine';
import { today } from '@/features/session/today';
import { useDataQuery } from '@/features/session/useDataQuery';

const HISTORY_DAYS = 400;
const SHOWN_DAYS = 42;
const HEALTH_DAYS = 28;
const RECENT = 5;

export const useToday = () => {
	const day = today();
	const since = daysBefore(day, HISTORY_DAYS);
	const healthSince = daysBefore(day, HEALTH_DAYS);
	return combine(
		[
			useDataQuery(keys.activities(since), (data) => data.activities.since(since)),
			useDataQuery(keys.health(healthSince), (data) => data.health.since(healthSince)),
			useDataQuery(keys.lastSync, (data) => data.sync.last()),
		],
		(activities, nights, sync) => {
			const stress = activities.map((activity) => ({ date: activity.localDate, stress: activity.load ?? 0 }));
			const form = trainingLoad(dailyStress(stress, since, day)).slice(-SHOWN_DAYS);
			return {
				day,
				nights,
				syncedAt: sync?.finishedAt ?? null,
				form,
				readiness: readiness(nights, form.at(-1)?.form ?? 0, day),
				night:
					nights.filter((n) => n.restingHr !== null || n.hrvMs !== null || n.sleepS !== null).at(-1) ?? null,
				recent: activities.slice(0, RECENT),
			};
		},
	);
};
