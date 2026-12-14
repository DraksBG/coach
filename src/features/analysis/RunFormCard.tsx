import { sportFamily } from '@core/plan';
import { useState } from 'react';
import type { ActivityDetail } from '@/data/types';
import Card from '@/ui/Card';
import Chips from '@/ui/Chips';
import { fullDate } from '@/ui/format';
import LineChart from '@/ui/LineChart';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';
import { useTheme } from '@/ui/theme';

type RunFormCardProps = {
	details: readonly ActivityDetail[];
};

type Metric = {
	key: string;
	label: string;
	pick: (run: ActivityDetail) => number | null;
	show: (value: number) => string;
	note: string;
};

const MIN_METRES = 3000;

const METRICS: readonly Metric[] = [
	{
		key: 'cadence',
		label: 'Cadence',
		pick: (run) => run.cadence,
		show: (value) => `${Math.round(value)} spm`,
		note: 'Steps per minute. Higher at the same pace usually means lighter, shorter steps.',
	},
	{
		key: 'stride',
		label: 'Stride',
		pick: (run) => (run.strideCm ? run.strideCm / 100 : null),
		show: (value) => `${value.toFixed(2)} m`,
		note: 'Length of one step. It grows with speed and with stronger push-off.',
	},
	{
		key: 'contact',
		label: 'Ground contact',
		pick: (run) => run.groundContactMs,
		show: (value) => `${Math.round(value)} ms`,
		note: 'Time each foot spends on the ground. Lower is springier.',
	},
	{
		key: 'ratio',
		label: 'Vertical ratio',
		pick: (run) => run.verticalRatio,
		show: (value) => `${value.toFixed(1)}%`,
		note: 'Bounce as a share of stride length. Lower means more of your effort goes forward.',
	},
	{
		key: 'power',
		label: 'Power',
		pick: (run) => run.avgPower,
		show: (value) => `${Math.round(value)} W`,
		note: 'Average running power. It reads effort on hills and in wind better than pace.',
	},
	{
		key: 'perBeat',
		label: 'Power per beat',
		pick: (run) => (run.avgPower && run.avgHr ? run.avgPower / run.avgHr : null),
		show: (value) => `${value.toFixed(2)} W`,
		note: 'Watts for each heartbeat per minute. Rising means more output for the same heart rate.',
	},
];

const mean = (values: readonly number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

const RunFormCard = ({ details }: RunFormCardProps) => {
	const theme = useTheme();
	const [picked, setPicked] = useState('cadence');
	const runs = [...details]
		.filter((run) => sportFamily(run.sport) === 'running' && (run.distanceM ?? 0) >= MIN_METRES)
		.sort((a, b) => a.startedAt.localeCompare(b.startedAt));
	const series = METRICS.map((metric) => ({
		metric,
		points: runs.flatMap((run) => {
			const value = metric.pick(run);
			return value === null ? [] : [{ date: run.localDate, value }];
		}),
	})).filter((row) => row.points.length > 1);
	const shown = series.find((row) => row.metric.key === picked) ?? series[0];
	const latest = shown?.points.at(-1);
	if (!shown || !latest) {
		return null;
	}
	const values = shown.points.map((point) => point.value);
	return (
		<Card>
			<Text variant="heading">Running form and power</Text>
			<Chips
				options={series.map((row) => ({ key: row.metric.key, label: row.metric.label }))}
				value={shown.metric.key}
				onChange={setPicked}
				label="Form reading"
			/>
			<LineChart
				label={`${shown.metric.label} over ${values.length} runs, latest ${shown.metric.show(latest.value)}`}
				labels={shown.points.map((point) => fullDate(point.date))}
				show={shown.metric.show}
				lines={[{ key: shown.metric.key, name: shown.metric.label, values, color: theme.accent }]}
			/>
			<Stats
				stats={[
					{ value: shown.metric.show(latest.value), label: 'Latest' },
					{ value: shown.metric.show(mean(values)), label: 'Average' },
					{ value: String(values.length), label: 'Runs' },
				]}
			/>
			<Text tone="muted">{shown.metric.note}</Text>
		</Card>
	);
};

export default RunFormCard;
