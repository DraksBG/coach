import { sportFamily, type PlanStatus } from '@core/plan';
import type { Activity, Planned } from '@/data/types';
import type { DayMark } from '@/features/calendar/DayCell';
import { SPORT_LOOK } from '@/features/sport/looks';

type PlannedDay = { session: Planned; status: PlanStatus };

export const dayMarks = (
	date: string,
	activities: readonly Activity[],
	planned: readonly PlannedDay[],
): DayMark[] => [
	...activities
		.filter((activity) => activity.localDate === date)
		.map((activity) => ({
			key: `a${activity.id}`,
			tone: SPORT_LOOK[sportFamily(activity.sport)].tone,
			planned: false,
		})),
	...planned
		.filter((row) => row.session.date === date && row.status !== 'done')
		.map((row) => ({
			key: `p${row.session.id}`,
			tone: row.status === 'missed' ? ('over' as const) : SPORT_LOOK[row.session.sport].tone,
			planned: true,
		})),
];
