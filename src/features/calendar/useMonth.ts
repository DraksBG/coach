import { monthEnd, monthOf, monthWeeks, shiftMonth } from '@core/calendar';
import { useState } from 'react';
import { keys } from '@/data/keys';
import { usePlanned } from '@/features/planned/usePlanned';
import { combine } from '@/features/session/combine';
import { today } from '@/features/session/today';
import { useDataQuery } from '@/features/session/useDataQuery';

export const useMonth = () => {
	const day = today();
	const [month, setMonth] = useState(monthOf(day));
	const [selected, setSelected] = useState(day);
	const weeks = monthWeeks(month);
	const from = weeks[0]?.[0] ?? `${month}-01`;
	const to = weeks.at(-1)?.[6] ?? monthEnd(month);
	const view = combine(
		[
			useDataQuery(keys.activitiesBetween(from, to), (data) => data.activities.between(from, to)),
			usePlanned(from, to),
		],
		(activities, planned) => ({ activities, planned }),
	);
	const show = (next: string, pick: string) => {
		setMonth(next);
		setSelected(pick);
	};
	return {
		day,
		month,
		weeks,
		selected,
		view,
		select: setSelected,
		move: (by: number) => show(shiftMonth(month, by), `${shiftMonth(month, by)}-01`),
		reset: () => show(monthOf(day), day),
	};
};
