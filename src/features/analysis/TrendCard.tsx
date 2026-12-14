import { StyleSheet, View } from 'react-native';
import Card from '@/ui/Card';
import { dayLabel, fullDate } from '@/ui/format';
import LineChart from '@/ui/LineChart';
import Stats from '@/ui/Stats';
import Text from '@/ui/Text';

export type TrendPoint = { date: string; value: number };

type TrendCardProps = {
	title: string;
	points: readonly TrendPoint[];
	color: string;
	show: (value: number) => string;
	unit?: string;
	note?: string;
};

const MIN_POINTS = 2;

const TrendCard = ({ title, points, color, show, unit = 'nights', note }: TrendCardProps) => {
	const latest = points.at(-1);
	if (!latest || points.length < MIN_POINTS) {
		return null;
	}
	const values = points.map((point) => point.value);
	const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
	const lowest = points.reduce((low, point) => (point.value < low.value ? point : low), latest);
	const highest = points.reduce((high, point) => (point.value > high.value ? point : high), latest);
	return (
		<Card>
			<View style={styles.head}>
				<Text variant="heading">{title}</Text>
				<Text variant="small" tone="muted">
					{points.length} {unit}
				</Text>
			</View>
			{note ? <Text tone="muted">{note}</Text> : null}
			<LineChart
				label={`${title}, latest ${show(latest.value)}`}
				labels={points.map((point) => fullDate(point.date))}
				show={show}
				lines={[{ key: title, name: title, values, color }]}
			/>
			<Stats
				stats={[
					{ value: show(latest.value), label: 'Latest' },
					{ value: show(mean), label: 'Average' },
					{ value: show(lowest.value), label: `Lowest, ${dayLabel(lowest.date)}` },
					{ value: show(highest.value), label: `Highest, ${dayLabel(highest.date)}` },
				]}
			/>
		</Card>
	);
};

export default TrendCard;

const styles = StyleSheet.create({
	head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
});
