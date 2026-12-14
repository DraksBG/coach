import { daysBefore } from '@core/days';
import { dailyStress, LOAD_WARMUP_DAYS, trainingLoad } from '@core/load';
import { zoneTotals } from '@core/zones';
import { keys } from '@/data/keys';
import { volumeView, type Range } from '@/features/analysis/volumeView';
import { combine } from '@/features/session/combine';
import { today } from '@/features/session/today';
import { useDataQuery } from '@/features/session/useDataQuery';

const START = '2000-01-01';

export const useAnalysis = (range: Range) => {
	const day = today();
	const loadSince = range.days ? daysBefore(day, range.days + LOAD_WARMUP_DAYS) : START;
	const since = range.days ? daysBefore(day, range.days - 1) : START;
	return combine(
		[
			useDataQuery(keys.activities(loadSince), (data) => data.activities.since(loadSince)),
			useDataQuery(keys.details(since), (data) => data.activities.details(since)),
			useDataQuery(keys.health(since), (data) => data.health.since(since)),
		],
		(activities, details, nights) => {
			const volume = volumeView(activities, range, day);
			const stress = activities.map((a) => ({ date: a.localDate, stress: a.load ?? 0 }));
			const first = activities.reduce((date, a) => (a.localDate < date ? a.localDate : date), day);
			return {
				day,
				volume,
				details,
				nights,
				load: trainingLoad(dailyStress(stress, first, day)).filter((d) => d.date >= volume.from),
				zones: zoneTotals(details.map((d) => [d.zone1S, d.zone2S, d.zone3S, d.zone4S, d.zone5S])),
			};
		},
	);
};
