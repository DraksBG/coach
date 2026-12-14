import { weekOf } from '@core/calendar';
import { weekStart } from '@core/days';
import { router } from 'expo-router';
import { keys } from '@/data/keys';
import Card from '@/ui/Card';
import Text from '@/ui/Text';
import MonthGrid from '@/features/calendar/MonthGrid';
import { usePlanned } from '@/features/planned/usePlanned';
import { useDataQuery } from '@/features/session/useDataQuery';

type WeekCardProps = {
	day: string;
};

const WeekCard = ({ day }: WeekCardProps) => {
	const week = weekOf(weekStart(day));
	const from = week[0] ?? day;
	const to = week[6] ?? day;
	const planned = usePlanned(from, to).data ?? [];
	const activities =
		useDataQuery(keys.activitiesBetween(from, to), (data) => data.activities.between(from, to)).data ?? [];
	const open = planned.filter((row) => row.status === 'planned').length;
	return (
		<Card>
			<Text variant="heading">This week</Text>
			<MonthGrid
				month={day.slice(0, 7)}
				weeks={[week]}
				today={day}
				selected={day}
				activities={activities}
				planned={planned}
				onSelect={() => router.navigate('/plan')}
			/>
			<Text tone="muted">
				{activities.length} recorded, {open} still planned. Filled dots are done, rings are planned.
			</Text>
		</Card>
	);
};

export default WeekCard;
