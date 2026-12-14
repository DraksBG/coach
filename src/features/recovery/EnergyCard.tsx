import type { HealthDetail } from '@/data/types';
import Card from '@/ui/Card';
import { fullDate } from '@/ui/format';
import Legend from '@/ui/Legend';
import LineChart from '@/ui/LineChart';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import { useTheme } from '@/ui/theme';

type EnergyCardProps = {
	nights: readonly HealthDetail[];
};

const DAYS = 14;
const HIGH_STRESS = 40;

const EnergyCard = ({ nights }: EnergyCardProps) => {
	const theme = useTheme();
	const days = nights
		.flatMap((night) =>
			night.batteryHigh === null || night.batteryLow === null
				? []
				: [{ ...night, high: night.batteryHigh, low: night.batteryLow }],
		)
		.slice(-DAYS);
	const last = days.at(-1);
	if (!last || days.length < 2) {
		return null;
	}
	const stress = last.stressAvg;
	return (
		<Card>
			<Text variant="heading">Body Battery and stress</Text>
			<Stats
				stats={[
					{ value: String(last.high), label: 'Highest today' },
					{ value: String(last.low), label: 'Lowest today' },
					{ value: stress === null ? '–' : String(stress), label: 'Average stress' },
				]}
			/>
			<LineChart
				label={`Body Battery high and low for ${days.length} days, latest ${last.high} and ${last.low}`}
				labels={days.map((day) => fullDate(day.date))}
				show={(value) => String(Math.round(value))}
				lines={[
					{ key: 'high', name: 'Highest', values: days.map((day) => day.high), color: theme.ok },
					{ key: 'low', name: 'Lowest', values: days.map((day) => day.low), color: theme.over, dashed: true },
				]}
			/>
			<Legend
				items={[
					{ label: 'Highest of the day', color: theme.ok },
					{ label: 'Lowest of the day', color: theme.over },
				]}
			/>
			<Text tone="muted">
				{last.batteryCharged === null
					? 'Sleep recharges it and training drains it.'
					: `Sleep and rest gave back ${last.batteryCharged}, the day took ${last.batteryDrained ?? 0}.`}{' '}
				{stress !== null && stress >= HIGH_STRESS
					? 'Stress ran high, so keep the evening calm.'
					: 'What each session cost is on its review.'}
			</Text>
		</Card>
	);
};

export default EnergyCard;
