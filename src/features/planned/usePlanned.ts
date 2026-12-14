import { planStatus } from '@core/plan';
import { keys } from '@/data/keys';
import { combine } from '@/features/session/combine';
import { today } from '@/features/session/today';
import { useDataQuery } from '@/features/session/useDataQuery';

export const usePlanned = (from: string, to: string) => {
	const day = today();
	return combine(
		[
			useDataQuery(keys.plan(from, to), (data) => data.plan.between(from, to)),
			useDataQuery(keys.activitiesBetween(from, to), (data) => data.activities.between(from, to)),
		],
		(plan, activities) =>
			plan.map((session) => {
				const recorded = activities.filter((a) => a.localDate === session.date).map((a) => a.sport);
				return { session, status: planStatus(session.date, session.sport, recorded, day) };
			}),
	);
};
