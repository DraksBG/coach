import type { PlanStatus } from '@core/plan';
import { OFF_KINDS, offLabel, offOn } from '@core/timeOff';
import { router } from 'expo-router';
import { keys } from '@/data/keys';
import type { Activity, Planned } from '@/data/types';
import Button from '@/ui/Button';
import Card from '@/ui/Card';
import Empty from '@/ui/Empty';
import { longDay } from '@/ui/format';
import Rows from '@/ui/Rows';
import Text from '@/ui/Text';
import PlannedRow from '@/features/planned/PlannedRow';
import { useDataQuery } from '@/features/session/useDataQuery';
import SessionRow from '@/features/sessions/SessionRow';

type DaySessionsProps = {
	date: string;
	today: string;
	activities: readonly Activity[];
	planned: readonly { session: Planned; status: PlanStatus }[];
};

const DaySessions = ({ date, today, activities, planned }: DaySessionsProps) => {
	const done = activities.filter((activity) => activity.localDate === date);
	const plans = planned.filter((row) => row.session.date === date);
	const periods = useDataQuery(keys.timeOff, (data) => data.timeOff.all()).data ?? [];
	const off = offOn(
		date,
		periods.map((period) => ({
			from: period.fromDate,
			to: period.toDate,
			kind: period.kind,
			note: period.note,
		})),
	);
	return (
		<Card>
			<Text variant="heading">{longDay(date)}</Text>
			{off ? (
				<Text tone="warn">
					{offLabel(off.kind)}: {OFF_KINDS.find((row) => row.key === off.kind)?.means}.
				</Text>
			) : null}
			<Rows>
				{plans.map((row) => (
					<PlannedRow key={row.session.id} {...row} />
				))}
				{done.map((activity) => (
					<SessionRow key={activity.id} activity={activity} />
				))}
			</Rows>
			{plans.length || done.length ? null : <Empty text="Nothing planned or recorded on this day." />}
			{date >= today ? (
				<Button
					label="Ask the coach for a session on this day"
					onPress={() =>
						router.navigate({
							pathname: '/coach',
							params: { ask: `Propose a session for ${date} that fits my week.` },
						})
					}
				/>
			) : null}
		</Card>
	);
};

export default DaySessions;
