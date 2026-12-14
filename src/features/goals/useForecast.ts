import { daysBefore } from '@core/days';
import { forecastLoad, loadPerMinute } from '@core/forecast';
import { dailyStress, LOAD_WARMUP_DAYS } from '@core/load';
import { keys } from '@/data/keys';
import { useDataQuery } from '@/features/session/useDataQuery';

const RECENT_DAYS = 90;

export const useForecast = (day: string, raceDay: string) => {
	const since = daysBefore(day, LOAD_WARMUP_DAYS);
	const activities = useDataQuery(keys.activities(since), (data) => data.activities.since(since)).data;
	const planned = useDataQuery(keys.plan(day, raceDay), (data) => data.plan.between(day, raceDay)).data;
	if (!activities || !planned) {
		return null;
	}
	const perMinute = loadPerMinute(activities.filter((a) => a.localDate >= daysBefore(day, RECENT_DAYS)));
	const history = dailyStress(
		activities.map((a) => ({ date: a.localDate, stress: a.load ?? 0 })),
		since,
		day,
	);
	return perMinute === null ? null : forecastLoad(history, planned, perMinute, day, raceDay);
};
