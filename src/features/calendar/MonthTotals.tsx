import { monthOf } from '@core/calendar';
import type { Activity } from '@/data/types';
import { hours, km } from '@/ui/format';
import Stats from '@/ui/Stats';

type MonthTotalsProps = {
	month: string;
	activities: readonly Activity[];
};

const MonthTotals = ({ month, activities }: MonthTotalsProps) => {
	const inMonth = activities.filter((activity) => monthOf(activity.localDate) === month);
	const sum = (pick: (activity: Activity) => number) => inMonth.reduce((total, a) => total + pick(a), 0);
	return (
		<Stats
			stats={[
				{ value: String(inMonth.length), label: 'Sessions' },
				{ value: hours(sum((a) => a.durationS)), label: 'Time' },
				{ value: km(sum((a) => a.distanceM ?? 0)), label: 'Distance' },
			]}
		/>
	);
};

export default MonthTotals;
