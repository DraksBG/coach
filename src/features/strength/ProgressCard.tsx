import { progress, type LoggedSet } from '@core/strength';
import { useState } from 'react';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import { fullDate } from '@/ui/format';
import LineChart from '@/ui/LineChart';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import { useTheme } from '@/ui/theme';

type ProgressCardProps = {
	sets: readonly LoggedSet[];
};

const kilos = (value: number) => `${value.toFixed(1)} kg`;

const change = (value: number) => `${value < 0 ? '−' : '+'}${kilos(Math.abs(value))}`;

const ProgressCard = ({ sets }: ProgressCardProps) => {
	const theme = useTheme();
	const lifts = progress(sets);
	const [picked, setPicked] = useState('');
	const lift = lifts.find((row) => row.exercise === picked) ?? lifts[0];
	const first = lift?.points[0];
	const latest = lift?.points.at(-1);
	if (!lift || !first || !latest) {
		return null;
	}
	const best = Math.max(...lift.points.map((point) => point.value));
	return (
		<Card>
			<Text variant="heading">Strength progress</Text>
			<Text tone="muted">Estimated one-rep max from your best set of each day.</Text>
			<Chips
				options={lifts.map((row) => ({ key: row.exercise, label: row.exercise }))}
				value={lift.exercise}
				onChange={setPicked}
				label="Exercise to chart"
			/>
			{lift.points.length > 1 ? (
				<LineChart
					label={`Estimated one-rep max for ${lift.exercise}, latest ${kilos(latest.value)}`}
					labels={lift.points.map((point) => fullDate(point.date))}
					show={kilos}
					lines={[
						{
							key: lift.exercise,
							name: lift.exercise,
							values: lift.points.map((point) => point.value),
							color: theme.accent,
						},
					]}
				/>
			) : null}
			<Stats
				stats={[
					{ value: kilos(latest.value), label: 'Latest' },
					{ value: kilos(best), label: 'Best' },
					{ value: change(latest.value - first.value), label: `Since ${fullDate(first.date)}` },
				]}
			/>
		</Card>
	);
};

export default ProgressCard;
