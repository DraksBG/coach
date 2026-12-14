import { daysBefore } from '@core/days';
import { adherence, skippedKinds } from '@core/insight';
import BarChart from '@/ui/BarChart';
import Card from '@/ui/Card';
import { fullDate } from '@/ui/format';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import { useTheme } from '@/ui/theme';
import { usePlanned } from '@/features/planned/usePlanned';
import { SPORT_LOOK } from '@/features/sport/looks';

type AdherenceCardProps = {
	day: string;
};

const WEEKS = 8;

const sessions = (count: number) => `${count} ${count === 1 ? 'session' : 'sessions'}`;

const AdherenceCard = ({ day }: AdherenceCardProps) => {
	const theme = useTheme();
	const from = daysBefore(day, WEEKS * 7 - 1);
	const yesterday = daysBefore(day, 1);
	const past = (usePlanned(from, yesterday).data ?? []).map((row) => ({
		date: row.session.date,
		sport: row.session.sport,
		done: row.status === 'done',
	}));
	if (!past.length) {
		return null;
	}
	const weeks = adherence(past, from, yesterday);
	const done = past.filter((row) => row.done).length;
	const skipped = skippedKinds(past)[0];
	return (
		<Card>
			<Text variant="heading">Plan followed</Text>
			<Text variant="display">{Math.round((done / past.length) * 100)}%</Text>
			<Text tone="muted">
				{done} of {sessions(past.length)} planned in the last {WEEKS} weeks were done.
			</Text>
			<BarChart
				label={`Planned sessions done and missed per week, ${weeks.length} weeks`}
				bars={weeks.map((week) => [week.done, week.planned - week.done])}
				colors={[theme.ok, theme.over]}
				names={['Done', 'Missed']}
				labels={weeks.map((week) => `Week of ${fullDate(week.week)}`)}
				show={sessions}
			/>
			<Stats
				stats={[
					{ value: String(done), label: 'Done' },
					{ value: String(past.length - done), label: 'Missed' },
				]}
			/>
			{skipped ? (
				<Text tone="muted">
					Most often missed: {SPORT_LOOK[skipped.sport].label.toLowerCase()}, {sessions(skipped.missed)}.
				</Text>
			) : null}
		</Card>
	);
};

export default AdherenceCard;
